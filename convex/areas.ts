import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getViewer } from "./lib/auth";
import { looksLikeEmail, normalizeNigerianPhone } from "./lib/phone";

/** Areas Farmkeke delivers to in one state (M-06 Choose your area). */
export const listServiceAreas = query({
  args: { state: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("serviceAreas")
      .withIndex("by_active_and_state_and_sortOrder", (q) =>
        q.eq("active", true).eq("state", args.state),
      )
      .take(200);
  },
});

/** States with at least one active service area (M-06 state picker). */
export const listServedStates = query({
  args: {},
  handler: async (ctx) => {
    const areas = await ctx.db
      .query("serviceAreas")
      .withIndex("by_active_and_state_and_sortOrder", (q) => q.eq("active", true))
      .take(500);
    return [...new Set(areas.map((area) => area.state))];
  },
});

const distanceKm = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLng = (bLng - aLng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

/** "Imo State", "imo" and "Imo" all name the same state. */
const sameState = (a: string, b: string) => {
  const norm = (s: string) => s.trim().replace(/\s+state$/i, "").toLowerCase();
  return norm(a) === norm(b);
};

/**
 * M-05: matches the phone's position to a served area. When none covers it
 * but `state` (the phone's own reverse-geocoded state) is one Farmkeke serves,
 * the nearest area in that state is used, so anywhere in a served state is
 * served even where the area circles leave a gap.
 */
export const matchLocation = query({
  args: { latitude: v.number(), longitude: v.number(), state: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const areas = await ctx.db
      .query("serviceAreas")
      .withIndex("by_active_and_state_and_sortOrder", (q) => q.eq("active", true))
      .take(500);
    let best: { area: (typeof areas)[number]; km: number } | null = null;
    let nearestInState: { area: (typeof areas)[number]; km: number } | null = null;
    for (const area of areas) {
      if (area.latitude === undefined || area.longitude === undefined) continue;
      const km = distanceKm(args.latitude, args.longitude, area.latitude, area.longitude);
      if (km <= (area.radiusKm ?? 5) && (best === null || km < best.km)) best = { area, km };
      if (args.state !== undefined && sameState(area.state, args.state) && (nearestInState === null || km < nearestInState.km)) {
        nearestInState = { area, km };
      }
    }
    best ??= nearestInState;
    if (best !== null) {
      const { _id, name, state, lga } = best.area;
      return { kind: "served" as const, area: { _id, name, state, lga } };
    }
    // Pickup is at the farm now, so there is no pickup point to suggest
    return { kind: "outside" as const, nearestPickupPoint: null };
  },
});

/**
 * M-07 / W-09b "Notify me when available". Takes an email, a Nigerian phone
 * number, or both (Phase 3c: `phone` added and `email` made optional).
 */
export const requestArea = mutation({
  args: {
    place: v.string(),
    state: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const rawEmail = args.email?.trim().toLowerCase() || undefined;
    const rawPhone = args.phone?.trim() || undefined;
    if (rawEmail === undefined && rawPhone === undefined) throw new ConvexError({ code: "CONTACT_REQUIRED" });
    if (rawEmail !== undefined && !looksLikeEmail(rawEmail)) throw new ConvexError({ code: "INVALID_EMAIL" });
    const phone = rawPhone === undefined ? undefined : normalizeNigerianPhone(rawPhone);
    if (phone === null) throw new ConvexError({ code: "INVALID_PHONE" });
    const email = rawEmail;
    const place = args.place.trim().slice(0, 120) || "Unknown";
    const user = await getViewer(ctx);
    const recent = [
      ...(email === undefined
        ? []
        : await ctx.db
            .query("areaRequests")
            .withIndex("by_email", (q) => q.eq("email", email))
            .take(20)),
      ...(phone === undefined
        ? []
        : await ctx.db
            .query("areaRequests")
            .withIndex("by_phone", (q) => q.eq("phone", phone))
            .take(20)),
    ];
    if (recent.some((r) => r.place === place)) return;
    await ctx.db.insert("areaRequests", {
      place,
      state: args.state,
      email,
      phone,
      userId: user?._id,
      latitude: args.latitude,
      longitude: args.longitude,
    });
  },
});

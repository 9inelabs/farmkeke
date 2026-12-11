// Dec 2026: all of Imo State as delivery areas (seed:imoAreas), and
// areas.matchLocation serving any spot in a served state.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api, internal } from "../convex/_generated/api";
import schema from "../convex/schema";
import { IMO_AREAS } from "../convex/lib/imoAreas";
import { modules } from "./modules";

test("seed:imoAreas adds every Imo area once and keeps staff's own", async () => {
  const t = convexTest(schema, modules);
  // New Owerri was added by staff before, without a centre
  await t.run(async (ctx) => {
    await ctx.db.insert("serviceAreas", { state: "Imo", name: "New Owerri", lga: "Owerri North", active: true, sortOrder: 1 });
  });

  const first = await t.mutation(internal.seed.imoAreas, {});
  expect(first).toEqual({ added: IMO_AREAS.length - 1, centred: 1, alreadyThere: 0 });
  const again = await t.mutation(internal.seed.imoAreas, {});
  expect(again).toEqual({ added: 0, centred: 0, alreadyThere: IMO_AREAS.length });

  const areas = await t.query(api.areas.listServiceAreas, { state: "Imo" });
  expect(areas).toHaveLength(IMO_AREAS.length);
  // Staff's area stays first; the new ones follow in order
  expect(areas[0].name).toBe("New Owerri");
  expect(areas[0].latitude).toBeCloseTo(5.4705);
  expect(new Set(areas.map((a) => a.lga)).size).toBe(27);
  expect(await t.query(api.areas.listServedStates, {})).toEqual(["Imo"]);
});

test("Owerri town and the rest of Imo are served; outside Imo is not", async () => {
  const t = convexTest(schema, modules);
  await t.mutation(internal.seed.imoAreas, {});

  // Central Owerri (the "not delivering to Owerri" case)
  const owerri = await t.query(api.areas.matchLocation, { latitude: 5.483, longitude: 7.033 });
  expect(owerri.kind).toBe("served");

  // Every area's own centre matches
  for (const a of IMO_AREAS) {
    const m = await t.query(api.areas.matchLocation, { latitude: a.latitude, longitude: a.longitude });
    expect(m.kind, a.name).toBe("served");
  }

  // Lagos is not, even with the state fallback naming a state we don't serve
  const lagos = await t.query(api.areas.matchLocation, { latitude: 6.5244, longitude: 3.3792, state: "Lagos" });
  expect(lagos.kind).toBe("outside");

  // A spot between circles counts when the phone says it is in Imo State
  const gap = { latitude: 5.2, longitude: 7.3 };
  expect((await t.query(api.areas.matchLocation, gap)).kind).toBe("outside");
  const inImo = await t.query(api.areas.matchLocation, { ...gap, state: "Imo State" });
  expect(inImo.kind).toBe("served");
  if (inImo.kind === "served") expect(inImo.area.state).toBe("Imo");
});

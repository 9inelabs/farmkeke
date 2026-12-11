# 36. All of Imo State as delivery areas

The website told a shopper in Owerri "We're not delivering to Owerri yet". Production had one delivery area, New Owerri, and a GPS position outside its 3 km circle counted as outside. Farmkeke now delivers anywhere in Imo State.

## 1. What was built, by file

- `convex/lib/imoAreas.ts` (new): the Imo delivery areas, each with an approximate centre and a radius.
  - 18 Owerri neighbourhoods. These are New Owerri, Ikenegbu, Owerri Town (Douglas, Wetheral), Aladinma, World Bank, Amakohia, Akwakuma, Orji, Egbu, Uratta, Emekuku, Naze, Irete, Umuguma, Avu, Nekede, Ihiagwa (FUTO) and Obinze.
  - All 27 local government areas.
  - The radii are generous, so the circles overlap and cover the state.
- `convex/seed.ts`: a new `seed:imoAreas` internal mutation, safe to run on production. Running it a second time changes nothing.
  - It adds the areas that are missing, after any already there.
  - An area with the same name is left as staff set it. If that area has no centre, it gets this list's centre so GPS can find it; production's New Owerri may be such an area.
- `convex/areas.ts`: `matchLocation` takes an optional `state`, the state the phone or browser reverse-geocoded.
  - When no area's circle covers the position, but the state is one Farmkeke serves, the nearest area in that state is used.
  - "Imo", "Imo State" and "imo" all count as the same state.
- `web/src/components/area/AreaPicker.tsx`: "Use my location" asks again with the state from OpenStreetMap before showing "We're not delivering to … yet".
- `app/(onboarding)/location.tsx`: the app asks again with the region from the phone's own reverse geocoding before showing the outside-area screen.
- Regenerated: `convex/_generated/api.d.ts`, `web/convex-spec/live-function-spec.json`, `web/src/convex/api.ts`.
- `convex-tests/areas.test.ts` (new): 2 tests.
  - The seed adds each area once, and keeps a staff-made area while giving it a centre.
  - Central Owerri and every area's centre are served; Lagos is not.
  - A spot between the circles is served only when the phone says it's in Imo State.

## 2. Deviations from the spec and why

- The audit decisions said to add production areas through Admin → Delivery areas. Adding 45 areas by hand is slow and easy to get wrong, so they come from a seed function instead. Staff can still edit any of them, or switch them off, in Admin.
- The fallback to the nearest area uses the device's reverse-geocoded state, not a map of the state's border. The circles alone cover most of the state; the fallback covers the gaps between them.

## 3. Bugs found and fixed

- The cause of the report: production had a single delivery area with a 3 km circle, so most of Owerri, and all of the rest of Imo, counted as outside.

## 4. Verification

- `cd convex-tests && node genmodules.mjs && npx vitest run`: 18 files, 127 tests passed. That's 125 before, plus the 2 new ones.
- `npx tsc --noEmit -p .` (the app): no errors.
- `cd web && npx tsc --noEmit`: no errors. Before this, `npm ci` was run in the root and in `web/`, because the Sentry packages added in report 35 weren't installed in this container.
- `cd web && NEXT_PUBLIC_CONVEX_URL=<dev URL> npm run build`: the build passed.

## 5. Open questions and guesses

- The area centres are approximate, from general knowledge of where each LGA and neighbourhood lies, not surveyed. A few circles at the state's edge may reach slightly into Abia, Anambra or Rivers. Staff price every delivery, so a stray order can be priced or declined. Staff can tighten any area in Admin → Delivery areas.
- The names of the Owerri neighbourhoods were chosen to match how people search; staff can rename them.

## 6. What's next

- The owner deploys the backend, then runs `npx convex run seed:imoAreas --prod` once.
- Then check on the website: "Use my location" in Owerri, and typing "Owerri", "Mbaise" or "Orlu" in the area picker.
- The app change reaches phones with the next EAS build.

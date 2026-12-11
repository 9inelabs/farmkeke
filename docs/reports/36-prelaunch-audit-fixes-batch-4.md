# 36: Pre-launch audit fixes, batch 4

- **Date:** 11 Dec 2026.
- **Commits:** `a9f0437` (ADM-03) and `c666433` (SEC-07, SEC-08), on `main`.
- **Pushed:** no. These are local commits.
- **What it completes:** the last code items from the owner's decisions on the pre-launch audit.

## 1. What was built, by file

### ADM-03: the website uses the backend's real types

**The generator**

- `scripts/gen-web-types.mjs` (new; run with `npm --prefix web run gen:types`):
  - compiles `convex/` with declarations only into `web/src/convex/backend/` (115 `.d.ts` files);
  - copies Convex's generated `api`, `dataModel` and `server` declarations beside them.
- The output needs only `convex` and `@convex-dev/auth`, which `web/` already has. Vercel, which installs only `web/`, builds as before: confirmed with `next build`.
- Run it after any backend change. It replaces the old `gen:api` and `gen:admin`.

**The website's api files**

- `web/src/convex/api.ts`: `api` is now typed as the backend's real `api`, so every argument and return value is exact. It also exports `Id` and `Doc`.
- `web/src/convex/admin.ts`: now `api.admin`.
- `web/scripts/gen-convex-api.mjs` and `gen-admin-api.mjs` are removed. They generated `any`-typed references, and would overwrite the new files.

**Hand-written types**

- 96 casts of query results to hand-written types removed, across 65 files.
- 19 hand-written types that nothing used any more were deleted.
- `NotificationPrefs`, `FavoriteItem` and `ServiceArea` now derive from the backend.
- The `returns/` folder went from 2,369 to about 2,070 lines.
- The remaining hand-written types are the website's own view shapes, for example the order timeline. Data now reaches them from typed queries, so a backend change that breaks them is a compile error.
- `web/eslint.config.mjs`: the generated folder is excluded from lint.
- 40 unused type imports and 3 dead local types were removed.

**Drift the real types caught**

1. `useViewer` and the session-expired page read `viewer.isAnonymous`, which the backend never sends. It sends `isGuest`.
   - `useViewer` also checked `isGuest`, so status was right.
   - The session-expired page could show a guest's empty name and email.
   - Both now use `isGuest`.
2. `orders.consumer.list` only sent `billReady` on unpaid active orders. It now always sends it, `false` when it doesn't apply, so every row has one shape. This was a backend change in `convex/orders/consumer.ts`.
3. Several types disagreed on null versus missing, or on plain strings versus a fixed list: `replyNote` and review `comment` (null, not missing), the dispatch `late` reason and the saved-item `unavailableReason` (plain strings). The hand-written types now match.
   - The dispatch badge shows the raw reason if a new one ever appears, instead of an empty badge.
4. `ServiceArea.deliveryFeeKobo` is optional in the backend but was required on the website. Nothing on the website reads it, so there was no visible bug; the type now matches.

### SEC-07 and SEC-08: unused and refused uploads are deleted

- **`convex/schema.ts`:** a new `fileClaims` table, indexed by storage ID.
- **`convex/lib/uploads.ts`:**
  - `validateImageUpload` now records every accepted file (`claimFile`);
  - a refused file is no longer "deleted" there, because the error undid that anyway. It stays unclaimed, and the clean-up removes it.
- **`convex/admin/riders.ts`:** rider profile and ID photos now go through `validateImageUpload`. They were the only uploads that skipped it, so any file type was accepted.
- **`convex/maintenance.ts`, `pruneUnusedUploads` (daily cron in `convex/crons.ts`):**
  - deletes files that were uploaded since tracking began, are at least a day old, and were never claimed;
  - looks back at most 7 days, and pages through all of them;
  - the first run after deploying only records when tracking began, so **files uploaded before this deploy are never touched**.
- **Tests:**
  - new test in `security.test.ts`, which checks that a refused SVG and an abandoned upload are deleted after a day, while an attached photo and a pre-tracking file stay;
  - `admin.test.ts`: the rider photo in the test now has a file type, because convex-test doesn't record one.

## 2. Deviations

- **ADM-03:** the hand-written view types the website builds for itself stay. Data reaches them from typed queries, so drift is still caught at compile time. Everything that just duplicated a query's result type was removed or derived.
- **ADM-03 approach:** rather than importing `convex/` source directly into the website, the types are generated into `web/`. Direct imports would need the repo-root packages, which Vercel doesn't install, so the build would fail.

## 3. Bugs found and fixed

- `viewer.isAnonymous` on the website (never sent by the backend).
- `billReady` missing from some order list rows.
- Rider photos accepted any file type.
- Refused uploads were never actually deleted.

## 4. Verification

| Command | Result |
| --- | --- |
| `npm.cmd test` in `convex-tests` | 126 of 126 pass (1 new test) |
| `npx tsc --noEmit` (app), `-p convex`, `web/` | 0 errors each |
| `cd web && npx next build` | Pass, 115 of 115 pages |
| `cd web && npx eslint src` | 0 errors, 1 warning (the `<img>` in `opengraph-image.tsx`, as before) |
| `npx expo export --platform android --platform ios` | Pass |
| `node scripts/gen-web-types.mjs` | Writes 115 declaration files |

## 5. Open questions

- None.

## 6. What's next

### For the owner

- **Deploy the backend:** `npx convex dev --once`, then `npx convex deploy`.
  - The schema adds the `fileClaims` table.
  - Uploads only start being recorded after this deploy, and the clean-up's first run just records the start time, so nothing already uploaded can be removed.
- **Push** when ready. The website changes are internal: types, plus one small fix on the session-expired page.

### For anyone changing the backend

- After changing `convex/`, run:
  - `node scripts/sync-generated-api.mjs`;
  - `node scripts/gen-web-types.mjs`;
  - `node convex-tests/genmodules.mjs`.
- Any new mutation that attaches an uploaded file must call `validateImageUpload` (or `claimFile`), or the file is deleted after a day.

### Remaining audit items

- All code items from the owner's decisions are done.
- Still open, outside the code:
  - Sentry DSNs (STORE-04);
  - the Apple Team ID and Android fingerprint (APP-03), and the APNs key (APP-02);
  - the Vercel domain and site address (WEB-01);
  - the Play Console and App Store privacy forms;
  - a check of the Admin Portal's signed-in pages on a phone and tablet;
  - the iPhone run after the App Store build.

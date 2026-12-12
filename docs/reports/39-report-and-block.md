# 39 Report and block, and Google in the privacy policy

This fixes two problems a developer flagged ahead of App Store and Play Store review.

- **No way to report or block other users.** App Store guideline 1.2 requires apps with user-to-user content to let people report it and block abusive users, and requires the developer to act on reports quickly.
- **The privacy policy didn't mention Google.** The Android app shows Google Maps whenever the build has a Google Maps key.

## 1. What was built, by file

### Backend (convex/)

- `schema.ts`
  - New table `contentReports`. It stores reports of a chat message, a review or a person, with the reason, optional details, a snapshot of what was reported, the status (open, actioned or dismissed) and the outcome.
  - New table `userBlocks`.
  - Messages gain `removedAt`.
- `lib/blocks.ts` (new): `blockBetween` says whether either person has blocked the other.
- `moderation.ts` (new). Each person can make 20 reports or blocks an hour, and every report alerts staff with `support.manage`.
  - `reportMessage`: only the other side's messages on your own order. Not your own messages, and not Farmkeke's.
  - `reportReview`: any signed-in person except the review's author.
  - `reportPerson`: the other person on your order.
  - `block` and `unblock`: by order. A block closes every chat between the two people, both ways, until the blocker unblocks. It also files a report so staff can look into it.
  - A person can't open a second report about the same thing while the first is still open.
- `chat.ts`
  - `thread` returns `blocked: { byMe, byThem }`, and `canSend` is false while either block exists.
  - `send` refuses with CHAT_BLOCKED.
  - Messages return `removed` and `canReport`.
  - Removed messages show as empty to both sides. Staff still see the original words.
  - `partyOf` is now exported.
- `admin/reports.ts` (new)
  - `list` and `openCount`, which need `support.view`.
  - `act`, which needs `support.manage` and a note. Its actions are remove message, hide review, mark dealt with, and no action. One action closes every open report about the same thing. It tells each reporter in the app and writes to the audit log. When the removed message is the newest in the chat, the chat list preview changes to "Message removed by Farmkeke".
  - `restore`: puts a removed message or hidden review back. It is audited.
- `lib/permissions.ts`: the descriptions of `support.view` and `support.manage` now mention reports. No new permission is needed.

### App

- `src/features/moderation/ReportSheet.tsx` (new): a bottom sheet with five reasons, optional details, and a thank-you screen.
- `src/features/moderation/ChatSafety.tsx` (new): the chat menu with "Report <name>" and "Block / Unblock <name>". Block asks for confirmation first. It also writes the note shown when a block closes a chat.
- `src/features/chat/ChatHeader.tsx`: a ⋯ button.
- `src/features/chat/ChatThread.tsx`
  - Press and hold one of the other side's messages to report it. Screen readers get this as an accessibility action.
  - Text in reportable messages can no longer be selected, because selecting would take over the long press.
  - Removed messages show "This message was removed by Farmkeke."
- `app/order/[id]/chat.tsx` and `app/farm-order/[id]/chat.tsx`: wire up the menu and the press-and-hold report, and show the blocked notes.
- `src/features/farm/ReviewsView.tsx` and `app/farm/reviews.tsx`: farms can report a review. Shoppers see star ratings in the app but no review text, so this is the only review list in the app.
- `src/components/icons/index.tsx`: a `MoreDots` icon.
- `src/lib/errors.ts`: messages for CHAT_BLOCKED, CANNOT_REPORT, CANNOT_BLOCK, DETAILS_TOO_LONG and RATE_LIMITED.

### Website

- `components/moderation/ReportDialog.tsx` and `ReportReviewButton.tsx` (new).
- `app/(focus)/orders/[orderId]/chat/ChatView.tsx`
  - **Report** and **Block / Unblock** in the chat header; Block asks for confirmation.
  - **Report** under each of the farm's messages.
  - The removed-message placeholder and the blocked notes.
- `components/shop/bits.tsx`: **Report** on each public review with text or tags. Signed-out visitors are sent to sign in first.
- `app/admin/(portal)/reports/` (new): Admin, Customer care, **Reports**. A sidebar badge shows open reports. There are three tabs: Open, Action taken and No action. Each card shows:
  - the snapshot and the reporter's details;
  - links to the reported person's page, the order and the chat;
  - buttons for each action, and a way to put content back.
- Admin order chat: removed messages are tagged "removed by Farmkeke".
- `components/admin/labels.ts`, `errors.ts`, `routes.ts`, `nav.ts` and `AdminShell.tsx`: labels, audit names, error text, the route, the menu item and the badge.
- `convex/returns/orders.ts` and `adminCare.ts`: the new fields.

### Policies (web/src/content/legal, copied to the app with `scripts/sync-legal.mjs`)

- `privacy.json`
  - New entries for **Google** (maps and address lookup in the Android app) and **Apple** (the same on iPhone), each linking to its own privacy policy.
  - OpenStreetMap is now described as the website's map provider.
  - Google and Apple are added to the transfers outside Nigeria.
  - Reports and blocks are added to what we collect, how we use it, and how long we keep it: reports for 2 years after they're handled, and blocks until removed.
- `acceptable-use.json`
  - Zero tolerance for objectionable content and abusive behaviour.
  - "Reporting a problem" now explains how to report and block in the app and on the website, and that we act within 24 hours.
  - Updated date: 12 December 2026.
- `terms.json`: report and block, zero tolerance, and the 24-hour promise.

### Tests

- `convex-tests/moderation.test.ts` (new) has 3 tests.
  - **Reporting a message:**
    - you can't report your own message or a message on someone else's order;
    - a second report while the first is open is refused;
    - staff are alerted and see the queue;
    - removing needs a note;
    - both sides see the message removed while staff still see it;
    - the chat list preview changes;
    - the reporter is told and the action is audited;
    - the message can be put back.
  - **Reporting a review:**
    - the author can't report it, and signed-out people can't either;
    - a farm and a shopper both report it;
    - hiding it closes both reports and takes it off the farm page;
    - each reporter's notification links to the right place.
  - **Blocking:**
    - the chat closes both ways and stays closed across all orders between the two;
    - only the blocker can unblock;
    - staff are told;
    - the order still completes;
    - unblocking reopens the chat;
    - strangers can't block, and non-staff can't read the queue.

## 2. Deviations and choices

- **A block only closes chats.** The order isn't cancelled, and the blocked person can still order from the farm and leave a review. Cancelling or hiding things would let a farm block a shopper to get rid of a bad review. Staff can still suspend an account from Customers or Farms, and Reports links straight to it.
- **Hiding a review keeps its stars in the farm's rating.** Only the text and tags leave the page. If a fake rating should come off the average too, that needs a separate change.
- **No new permission.** Reports use the existing support permissions, so Support staff see them straight away with no grant command to run.
- **The Apple entry wasn't in the developer's note.** The iPhone app uses Apple Maps, and the phone's own address lookup sends locations to Apple. It's listed for the same reason as Google.

## 3. Bugs found and fixed

- **The app's legal text was out of date.** Before this change, `src/content/legal` didn't match the website: the held-payments policy changes in phase 38 were never copied to the app. Running `node scripts/sync-legal.mjs` fixed it, and `--check` now passes.
- **A shared-text edit changed the wrong type.** While adding `removed` and `canReport` to the website's chat message type, a find-and-replace also changed an older type, `ChatMessage`, which has the same lines. Web tsc caught it and the extra change was taken back out.

## 4. Verification

- `node scripts/sync-generated-api.mjs`: 116 modules.
- `node scripts/gen-web-types.mjs`: wrote 122 declaration files.
- `cd convex-tests && node genmodules.mjs`: 121 modules.
- `npx tsc --noEmit -p convex`: clean.
- `npx tsc --noEmit -p .` (app): clean.
- `cd web && npx tsc --noEmit -p .`: clean.
- `cd convex-tests && npx vitest run`: 19 files, 137 tests passed. 3 of them are new.
- `cd web && npx eslint` on the changed folders: clean.
- `cd web && NEXT_PUBLIC_CONVEX_URL=https://incredible-wolf-877.eu-west-1.convex.cloud npm run build`: compiled successfully, including `/admin/reports`.
- `node scripts/sync-legal.mjs --check`: "App legal text matches the website."
- Not done: running the app on a phone. The press-and-hold and the ⋯ sheet were checked by typecheck only.

## 5. Open questions

- **The 24-hour promise.** The terms and the acceptable use policy now say reports are looked at within 24 hours. Someone needs to watch Admin, Reports every day. Alerts go to everyone with `support.manage`.
- Should a hidden review also come off the farm's average rating?
- **Telling App Review.** It helps to mention this in App Review notes, for example: "Report: press and hold a message, or tap ⋯ in a chat. Block: ⋯ in a chat. Farms can report reviews under Reviews."

## 6. What's next

- `git pull`, then `npx convex deploy`.
- Build a new app version for both stores.

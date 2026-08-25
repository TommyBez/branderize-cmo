# Private CMO

The CMO surface lists owner-private conversations and opens a new one from a title. Intents and Objects stay visible to the brand; the chat does not. If the CMO runtime cannot attach, the thread stays read-only.

## Sub-features

- `cmo-list` shows the private archive for the current user.
- `cmo-open` creates a conversation from New conversation.
- `cmo-composer` exposes Message to the CMO and Send when the runtime is reachable.
- `cmo-unreachable` shows the read-only fallback when the runtime cannot attach.

## How to get to it (user POV)

- Choose `CMO` in the sidebar.
- From an empty Intent register, choose `Go to the CMO →`.
- Open an existing conversation link under the archive heading `Conversazioni`.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. The user is signed in as an owner, admin, or member (not viewer).
- The CMO index heading `Yours alone, inside the brand.` is visible after `.navigation-pending` is gone.
- Doctor agent health `200` on `cmo.localhost` is not enough for the composer. The app process must reach `AGENT_CMO_URL`.

- **Empty archive.** If there are no conversations, the compact empty state says `You do not have a conversation for this brand yet.` The section eyebrow is `Your archive`. The heading is `Conversazioni`.
- **Name a thread.** Fill `New conversation` with `Verify CMO <runId>`. Run `page.getByLabel('New conversation').fill('Verify CMO <runId>')`.
- **Open.** Choose `Open`. Run `page.getByRole('button', { exact: true, name: 'Open' }).click()`. The URL matches `/brands/<brandId>/cmo/<conversationId>`.
- **Composer (runtime reachable).** The textbox `Message to the CMO` is present. The submit button is `Send`. Helper text says `Turns stay private to the conversation owner.` A new thread shows `Start from an outcome, not a task list.` `Reload` refreshes without creating a second conversation.
- **Runtime unreachable.** The banner is `Runtime unreachable` / `The projection stays available as read-only.` There is no `Send`. Empty audit copy is `No audit messages available.` This is a valid proof of `cmo-open` plus `cmo-unreachable`. Do not treat it as a failed open.
- **Proof.** Return to `CMO` in the sidebar. The archive contains a link named `Verify CMO <runId>`. Capture that list. Opening the link again must show the same conversation URL, not a new id.

## Gotchas

- `getByRole('button', { name: 'Open' })` also matches `Open the selected brand` and `Open Next.js Dev Tools`. Always use `{ exact: true, name: 'Open' }`.
- Sending a turn talks to the real local CMO root and may create hosted Vercel sandboxes. Proving `cmo-open` does not require `Send`. If you do send, say so in the evidence and wait for a visible assistant message or an error alert. Do not treat a spinner as success.
- Viewer role sees `Your current role cannot open or send new ones.` Do not fail the feature for a missing `Open` button in that case.
- Conversation titles are owner-private. Another signed-in member of the same brand must not see `Verify CMO <runId>` in their archive.
- `sourceTaskId` in the query string is a Work claim for the next turn only. Leave it unset unless you are proving that path.
- Cleanup stops the fleet. It does not delete the conversation row.

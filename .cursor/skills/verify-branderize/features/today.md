# Today

After a brand exists, Today is the default workspace. It summarizes draft Intents, approvals, active work, and missing provider slots without moving those records onto other registers.

## Sub-features

- `today-open` shows the attention board for the current brand.
- `today-empty` names the four empty states when nothing is waiting.
- `today-links` opens proposals, approvals, Work, and Connections.

## How to get to it (user POV)

- After sign-in with a brand, `/` redirects to `/brands/<brandId>/today`.
- Choose `Today` in the sidebar navigation named `Primary`.
- Choose the wordmark `Branderize CMO`.
- Choose a brand in `Brand` and `Open the selected brand`.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. A brand exists for the session.
- Wait until `.navigation-pending` is gone. The pending shell already shows `What needs attention.`

- **Open Today.** Go to `/` or choose `Today`. Run `page.getByRole('link', { exact: true, name: 'Today' }).click()`. The heading is `What needs attention.` The eyebrow is `Today`. The header aside shows the brand name and the website hostname.
- **Proposals.** The section heading is `Drafts waiting to be adopted`. Empty copy is `No draft Intents. The register still holds settled work.` The link `Open proposals →` goes to `/intent/proposals`.
- **Approvals.** The section heading is `Human attention before the work`. Empty copy is `Nothing is awaiting approval.` The link `Open inbox →` goes to `/approvals`.
- **Work.** The section heading is `Queued or running`. Empty copy is `No active work. Awaiting approval is human attention, not a running task.` The link `Open Work →` goes to `/work`.
- **Connections.** The section heading is `Provider slots`. When both slots are empty, copy is `Missing: Notion and Typefully. Secrets stay outside the graph.` The link `Open Connections →` goes to `/connections`.
- **Proof.** Capture Today after the pending shell is gone. The screenshot must show `Primary` and the current brand name.

## Gotchas

- Today is first in `Primary` (`01`). Do not treat Intent as the post-login default.
- Empty Today is a valid proof. Drafts, approvals, and tasks are created from CMO turns or provider work, not from this page.
- Do not follow Connect on Today — Connections is its own feature.

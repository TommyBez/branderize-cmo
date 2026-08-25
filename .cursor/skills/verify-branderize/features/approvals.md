# Approvals

The approval inbox is human attention before public or provider work. Each row has a kind-specific approve. Bulk approval is not available.

## Sub-features

- `approvals-open` shows the inbox and the awaiting-approval count.
- `approvals-empty` names the clear state.

## How to get to it (user POV)

- From Today, choose `Open inbox →`.
- From Work, choose `Approval inbox →`.
- Open `/brands/<brandId>/approvals`.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. A brand exists for the session.
- Wait until `.navigation-pending` is gone.

- **Open inbox.** The heading is `Human attention before the work.` The lede says each row has a kind-specific approve and that bulk approval is not available.
- **Empty.** The counter is `0 awaiting approval`. The empty heading is `Nothing is awaiting approval.` Copy says dismissed commitments stay terminal until someone reopens them. There is no `Approve all` control.
- **Populated.** A row shows a kind-specific approve such as `Approve Notion page-create`, plus dismiss and cancel, unless the role is viewer (`Viewers can read this inbox only.`).
- **Proof.** Capture the empty inbox unless a real commitment is already waiting. Do not fabricate an approval row.

## Gotchas

- Rows appear only after specialist work that asks for human activation. That usually needs a reachable CMO runtime. Empty is the local default.
- Do not treat Today’s approvals section as this page. Follow `Open inbox →`.

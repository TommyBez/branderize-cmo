# Intent proposals

Draft Intents stay off the register until someone adopts them. The proposals list is reachable from Intent and from Today.

## Sub-features

- `proposals-open` shows drafts that are not on the register.
- `proposals-empty` names the empty state when the CMO has not proposed a draft.

## How to get to it (user POV)

- From Intent, choose the `proposals` link in the lede.
- From Today, choose `Open proposals →`.
- Open `/brands/<brandId>/intent/proposals`.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. A brand exists for the session.
- Wait until `.navigation-pending` is gone.

- **Open proposals.** Go to `/brands/<brandId>/intent/proposals`. The back link is `← Intent register`. The heading is `Drafts stay off the register.`
- **Empty.** The empty heading is `There is no draft Intent.` Copy says `The CMO can propose one in an explicit turn.`
- **Populated.** A draft appears as a link named the statement. Opening it shows `Adopt or abandon this draft.` Viewers see `You can read this proposal without changing it.`
- **Proof.** Capture the list. Empty is valid. Do not invent a draft from the verify harness.

## Gotchas

- Adopt / Abandon require a CMO-proposed draft. That path needs a reachable CMO runtime and an explicit turn. If the composer is `Runtime unreachable`, treat adopt/abandon as `verified-unreachable` with that prerequisite.
- Unknown proposal ids can hang on `Loading the proposal.` That is a product gap, not a missing empty state.

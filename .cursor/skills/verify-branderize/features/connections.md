# Connections

Notion and Typefully appear as account labels and scopes. Tokens never render. Missing slots show a grant form; granted slots show Disconnect.

## Sub-features

- `connections-open` shows both provider slots.
- `connections-missing` names the empty grant forms.

## How to get to it (user POV)

- From Today, choose `Open Connections →`.
- Open `/brands/<brandId>/connections`.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. A brand exists for the session.
- Wait until `.navigation-pending` is gone.

- **Open Connections.** The heading is `Providers stay outside the graph.` Two articles are visible: `Notion` and `Typefully`.
- **Missing.** Each missing slot shows eyebrow `Missing`, copy `This brand has no active <slot> connection.`, labels `Account label`, `Connector`, `Installation id`, `Scopes`, and a button `Connect Notion` or `Connect Typefully`.
- **Proof.** Capture the missing forms. Do not submit Connect unless you are proving a granted slot — that writes to the shared Neon branch. A grant proof must then show eyebrow `Granted`, an account label, and `Disconnect Notion` / `Disconnect Typefully`. Tokens must not appear.

## Gotchas

- Today’s Connections blurb (`Missing: Notion and Typefully.`) is not this page.
- Viewers do not see the Connect forms.
- Do not paste real provider secrets into this form during a verify run.

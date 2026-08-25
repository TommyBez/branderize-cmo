# Intent workspace

The console sidebar is the way a signed-in user moves between Today, Intent, Brand Context, Work, and CMO for the current brand. Today is the default workspace after a brand exists. Intent is the settled-goal register.

## Sub-features

- `nav-today` opens Today.
- `nav-intent` opens the Intent register.
- `nav-context` opens Brand Context.
- `nav-work` opens the Work ledger.
- `nav-cmo` opens the private CMO list.
- `nav-brand-switch` changes brand from the Brand select.

## How to get to it (user POV)

- After sign-in with a brand, `/` redirects to `/brands/<brandId>/today`.
- Choose `Today`, `Intent`, `Brand Context`, `Work`, or `CMO` in the sidebar navigation named `Primary`.
- Choose a brand in `Brand` and `Open the selected brand`.
- Choose the wordmark `Branderize CMO` to return to Today.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy. A brand exists for the session (onboarding or an earlier verify brand you created).
- The shell wordmark `Branderize CMO` and a `Sign out` button are visible.
- Wait until `.navigation-pending` is gone on each page. Pending shells reuse the settled `h1`.

- **Today.** Open `/`. The URL is `/brands/<brandId>/today`. The heading is `What needs attention.`
- **Intent.** Choose `Intent`. Run `page.getByRole('link', { exact: true, name: 'Intent' }).click()`. The heading is `The result before the work.` The eyebrow is `Intent register`. After onboarding, a link named the first goal is present. If there is no goal, the empty state heading is `There is no goal yet.` and a link `Go to the CMO →` is present.
- **Brand Context.** Choose `Brand Context`. The heading is `Sources, then proof.` Status copy is one of `The site is becoming Brand Context.`, `The site is not in Brand Context yet.`, `The brand has an active Brand Context.`, or `The claim can be resumed safely.`
- **Work.** Choose `Work`. The heading is `Work leaves a receipt.` Empty copy is `No tasks yet. The CMO can send specialist work only from one active, unambiguous Intent.`
- **CMO.** Choose `CMO`. The heading is `Yours alone, inside the brand.` A privacy mark reads `Owner-private`.
- **Brand switch.** The combobox `Brand` shows the current brand. Changing it and choosing `Open the selected brand` loads that brand's Today page.
- **Proof.** Capture Today, then Intent, from the same session. Both screenshots must show the sidebar `Primary` navigation and the current brand name.

## Gotchas

- Navigation links include a decorative `01`–`05` prefix in the DOM. Use `{ exact: true, name: 'Intent' }` as the Phase 0 suite does.
- The wordmark DOM text is `Branderize` plus `CMO` with no space. It links to Today, not Intent.
- Brand Context `Start import` talks to Context.dev with the real local key. Prove that on the Brand Context feature with `https://skillsboard.sh`.
- Viewer role can read but cannot create conversations. Check the sidebar foot for the role before treating `Open` as available.

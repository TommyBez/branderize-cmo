# Create a brand

Onboarding creates the organization, brand, website, and first goal, then opens Brand Context for that brand. The first goal is already on the Intent register. This writes to the shared Neon development branch.

## Sub-features

- `onboard-open` shows the New brand form after a session with no brand.
- `onboard-create` persists organization, brand, website, and first goal.
- `onboard-continue` lands on Brand Context with the new website visible.

## How to get to it (user POV)

- Sign in with an email that has no brand. `/` redirects to `/onboarding`.
- Open `http://app.localhost:1355/onboarding` while signed in.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy and `app.drive` is `ok`.
- The browser has a fresh local session (see sign-in).
- The page heading is `Start with the brand.`
- Choose unique slugs. Example: org `verify-org-<runId>`, brand `verify-brand-<runId>`.
- For a later Brand Context import, Website must be `https://skillsboard.sh`. Create itself only checks an `https:` URL shape.

- **Confirm form.** Labels `Organization name`, `Organization slug`, `Brand name`, `Brand slug`, `Website`, and `First goal` are present. The submit button is `Create brand and continue`.
- **Fill identity.**

```
page.getByLabel('Organization name').fill('Verify Org <runId>')
page.getByLabel('Organization slug').fill('verify-org-<runId>')
page.getByLabel('Brand name').fill('Verify Brand <runId>')
page.getByLabel('Brand slug').fill('verify-brand-<runId>')
page.getByLabel('Website').fill('https://skillsboard.sh')
page.getByLabel('First goal').fill('Make the skillsboard verify run produce a visible Intent.')
```

- **Submit.** Choose `Create brand and continue`. The button may read `Creating…` while pending.
- **Land on Brand Context.** The URL matches `/brands/<uuid>/context`. Wait until `.navigation-pending` is gone. The heading is `Sources, then proof.` Status is `The site is not in Brand Context yet.` A link named like `https://skillsboard.sh ↗` is visible. `Start import` is available.
- **Intent still holds the goal.** Choose `Intent`. A link named `Make the skillsboard verify run produce a visible Intent.` is in the register.
- **Proof.** Capture Brand Context, not the onboarding form. Re-open `/` and confirm it redirects to `/brands/<same-uuid>/today` (heading `What needs attention.`), not `/onboarding` and not Intent.

## Gotchas

- Website create accepts any syntactically valid `https:` URL. `http://` or a bare hostname fails. A fake `https://verify-<runId>.example` host can still create a brand, but Context.dev cannot crawl it. Use `https://skillsboard.sh` when import is in the same run.
- Slugs must match `[a-z0-9]+(?:-[a-z0-9]+)*`. Uppercase and spaces fail.
- This mutates the shared development database. Do not reuse a teammate's brand slug. Do not delete other people's brands during cleanup.
- If the user already has a brand, `/` skips onboarding and goes to Today. Use a new email.
- A first-run user with no organizations sees required org fields. A user who already belongs to an organization sees an `Organization` select plus `Create a new organization`. Do not treat `getByLabel('Organization')` as that select — it also matches Organization name and slug.

# Brand Context

Brand Context is how the brand website enters the graph. Import talks to Context.dev, copies assets privately, and only then shows Objects. If the source fails, nothing is invented.

## Sub-features

- `context-open` shows import status and the Object browser.
- `context-import` starts a real crawl of the brand website.
- `context-object` opens the current record after a successful import.

## How to get to it (user POV)

- After creating a brand, the console lands on `/brands/<brandId>/context`.
- Choose `Brand Context` in `Primary`.
- From a ready status, choose `Open current record` or an Object card.

## Driving it with verify-branderize

Preconditions:

- Fleet launch is healthy and `app.drive` is `ok`.
- The brand website is `https://skillsboard.sh`. A `https://verify-*.example` host can show this page but cannot finish a real import.
- `apps/app/.env.local` has `CONTEXT_DEV_API_KEY`.
- Wait until `.navigation-pending` is gone before looking for `Start import`.

- **Open Brand Context.** Choose `Brand Context`. The heading is `Sources, then proof.` Incomplete status is `Import required` / `The site is not in Brand Context yet.` The website link is `https://skillsboard.sh ↗`. The Object browser says `0 visible objects` and `No Objects have been produced for this brand.`
- **Start import.** Choose `Start import`. The button may read `Importing…`. Wait up to about three minutes.
- **Success.** A status says `Brand Context imported with its source attached.` After reload, status is `The brand has an active Brand Context.` `Open current record` is present. The Object browser count is greater than zero.
- **Failure.** An alert appears (often `The service is temporarily unavailable.` or `Import is not configured in this environment.`). Status stays `The site is not in Brand Context yet.` Objects stay at zero. That is fail-closed proof, not a skip. `Start import` remains available to retry.
- **Object.** On success, choose `Open current record`. The URL matches `/brands/<brandId>/objects/<objectId>`. Artifact records expose `Preview ↗` and `Download`. Preview without a session is `401`.
- **Proof.** Capture Brand Context before import and after the action settles. The after-import artifact must show either Objects / `Open current record` or the fail-closed alert plus an empty register.

```sh
node .cursor/skills/verify-branderize/bin/drive-console.mjs \
  --email verify-<runId>@example.test \
  --website https://skillsboard.sh \
  --import \
  --out test-results/verify-branderize/<runId>/console
```

## Gotchas

- Do not start an import against a reserved `.example` host and call that a real test. Context.dev cannot crawl it.
- The pending shell heading is already `Sources, then proof.` A capture taken too early reports `Start import` as missing.
- Import is a server action against the live Context.dev key. Timeouts and provider errors surface as the generic unavailable alert.
- Unknown object ids can sit on `Loading the Object.` / `Opening the record.` instead of the branded 404. That is a product gap. Do not treat the hang as missing documentation.
- Do not delete imported Objects from Neon during cleanup.

#!/usr/bin/env node

import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from '@playwright/test'

import {
  fleetAppOrigin,
  INTENT_HEADING,
  ONBOARDING_HEADING,
  REAL_IMPORT_WEBSITE,
  SIGN_IN_HEADING,
  TODAY_HEADING,
} from '../lib/paths.mjs'
import { waitForWorkspace } from '../lib/workspace.mjs'

const usage = () => {
  process.stderr.write(
    'Usage: node bin/drive-console.mjs --out <dir> --email <email> [--website https://skillsboard.sh] [--import] [--cmo-title <title>]\n'
  )
  process.exit(1)
}

const args = process.argv.slice(2)
const options = {
  cmoTitle: undefined,
  email: undefined,
  importContext: false,
  out: undefined,
  website: REAL_IMPORT_WEBSITE,
}

for (let index = 0; index < args.length; index += 1) {
  const flag = args[index]
  if (flag === '--import') {
    options.importContext = true
    continue
  }
  const value = args[index + 1]
  if (value === undefined) {
    usage()
  }
  if (flag === '--out') {
    options.out = value
  } else if (flag === '--email') {
    options.email = value
  } else if (flag === '--website') {
    options.website = value
  } else if (flag === '--cmo-title') {
    options.cmoTitle = value
  } else {
    usage()
  }
  index += 1
}

if (options.out === undefined || options.email === undefined) {
  usage()
}

const slugFromEmail = options.email
  .split('@')[0]
  .toLowerCase()
  .replaceAll(/[^a-z0-9]+/g, '-')
  .replaceAll(/(^-|-$)/g, '')
const orgSlug = `${slugFromEmail}-org`
const brandSlug = `${slugFromEmail}-brand`
const firstGoal = 'Make the skillsboard verify run produce a visible Intent.'
const appOrigin = fleetAppOrigin()
const evidenceRoot = resolve(options.out)
const notes = []

const capture = async (page, name, extra = {}) => {
  const out = resolve(evidenceRoot, name)
  mkdirSync(out, { recursive: true })
  await waitForWorkspace(page)
  const title = await page.title()
  const aria = await page.locator('main').ariaSnapshot()
  await page.screenshot({ fullPage: true, path: resolve(out, 'page.png') })
  writeFileSync(resolve(out, 'title.txt'), `${title}\n`)
  writeFileSync(resolve(out, 'aria.txt'), `${aria}\n`)
  writeFileSync(
    resolve(out, 'notes.md'),
    [
      `# ${name}`,
      '',
      `- url: ${page.url()}`,
      `- title: ${title}`,
      ...Object.entries(extra).map(([key, value]) => `- ${key}: ${value}`),
      '',
    ].join('\n')
  )
  notes.push({ extra, name, title, url: page.url() })
}

const headingText = async (page) => page.locator('main h1').first().innerText()

const brandIdFromUrl = (url) => url.match(/\/brands\/([^/]+)/)?.[1] ?? 'unknown'

const browser = await chromium.launch()
const context = await browser.newContext({
  ignoreHTTPSErrors: true,
  reducedMotion: 'reduce',
  viewport: { height: 900, width: 1280 },
})
const page = await context.newPage()
page.setDefaultTimeout(30_000)

try {
  mkdirSync(evidenceRoot, { recursive: true })
  await page.goto(`${appOrigin}/sign-in`, { waitUntil: 'domcontentloaded' })
  await waitForWorkspace(page)

  if (
    (await headingText(page)) === TODAY_HEADING ||
    page.url().includes('/today')
  ) {
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByRole('heading', { name: SIGN_IN_HEADING }).waitFor()
  }

  await page.getByRole('heading', { name: SIGN_IN_HEADING }).waitFor()
  await page.getByRole('textbox', { name: 'Email' }).fill(options.email)
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await page
    .getByText(`Local development for ${options.email}: enter any code.`)
    .waitFor()
  await capture(page, 'signin-awaiting-code', { email: options.email })
  await page.getByRole('textbox', { name: 'Sign-in code' }).fill('123456')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/(onboarding|brands\/.+)/, { timeout: 30_000 })
  await waitForWorkspace(page)
  await capture(page, 'signin-after-verify', {
    heading: await headingText(page),
  })

  if (page.url().includes('/onboarding')) {
    await page.getByRole('heading', { name: ONBOARDING_HEADING }).waitFor()
    const orgSelect = page.locator('select[name="organizationId"]')
    if ((await orgSelect.count()) > 0) {
      await orgSelect.selectOption({ label: 'Create a new organization' })
    }
    await page.getByLabel('Organization name').fill(`Verify ${slugFromEmail}`)
    await page.getByLabel('Organization slug').fill(orgSlug)
    await page.getByLabel('Brand name').fill(`Verify ${slugFromEmail}`)
    await page.getByLabel('Brand slug').fill(brandSlug)
    await page.getByLabel('Website').fill(options.website)
    await page.getByLabel('First goal').fill(firstGoal)
    await page
      .getByRole('button', { name: 'Create brand and continue' })
      .click()
    await page.waitForURL(/\/brands\/.+\/context/, { timeout: 45_000 })
    await waitForWorkspace(page)
  }

  const brandId = brandIdFromUrl(page.url())
  if (!page.url().includes('/context')) {
    await page.goto(`${appOrigin}/brands/${brandId}/context`, {
      waitUntil: 'domcontentloaded',
    })
    await waitForWorkspace(page)
  }
  await capture(page, 'context', {
    brandId,
    website: options.website,
  })

  let importResult = 'skipped'
  if (options.importContext) {
    const startImport = page.getByRole('button', { name: 'Start import' })
    if ((await startImport.count()) === 0) {
      importResult = 'unavailable'
    } else {
      page.setDefaultTimeout(180_000)
      await startImport.click()
      const success = page.getByRole('status').filter({
        hasText: 'Brand Context imported with its source attached.',
      })
      const failure = page.getByRole('alert')
      try {
        await Promise.race([
          success.waitFor({ timeout: 170_000 }).then(() => {
            importResult = 'success'
          }),
          failure.waitFor({ timeout: 170_000 }).then(async () => {
            importResult = `error:${(await failure.innerText()).slice(0, 240)}`
          }),
        ])
      } catch {
        importResult = 'timeout'
      }
      page.setDefaultTimeout(30_000)
      await page.reload({ waitUntil: 'domcontentloaded' })
      await waitForWorkspace(page)
    }
    await capture(page, 'context-after-import', { importResult })
  }

  await page.goto(`${appOrigin}/`, { waitUntil: 'domcontentloaded' })
  await page.waitForURL(/\/brands\/.+\/today/)
  await waitForWorkspace(page)
  await page.getByRole('heading', { name: TODAY_HEADING }).waitFor()
  await capture(page, 'today', { heading: await headingText(page) })

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { exact: true, name: 'Intent' })
    .click()
  await waitForWorkspace(page)
  await page.getByRole('heading', { name: INTENT_HEADING }).waitFor()
  await capture(page, 'intent', { heading: await headingText(page) })

  await page.goto(`${appOrigin}/brands/${brandId}/work`, {
    waitUntil: 'domcontentloaded',
  })
  await waitForWorkspace(page)
  await capture(page, 'work', { heading: await headingText(page) })

  await page.goto(`${appOrigin}/brands/${brandId}/intent/proposals`, {
    waitUntil: 'domcontentloaded',
  })
  await waitForWorkspace(page)
  await capture(page, 'proposals', { heading: await headingText(page) })

  await page.goto(`${appOrigin}/brands/${brandId}/approvals`, {
    waitUntil: 'domcontentloaded',
  })
  await waitForWorkspace(page)
  await capture(page, 'approvals', { heading: await headingText(page) })

  await page.goto(`${appOrigin}/brands/${brandId}/connections`, {
    waitUntil: 'domcontentloaded',
  })
  await waitForWorkspace(page)
  await capture(page, 'connections', { heading: await headingText(page) })

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { exact: true, name: 'CMO' })
    .click()
  await waitForWorkspace(page)
  await capture(page, 'cmo-index', { heading: await headingText(page) })

  if (options.cmoTitle !== undefined) {
    await page.getByLabel('New conversation').fill(options.cmoTitle)
    await page.getByRole('button', { exact: true, name: 'Open' }).click()
    await page.waitForURL(/\/cmo\/[0-9a-f-]+/)
    await waitForWorkspace(page)
    await capture(page, 'cmo-thread', {
      composer: String(
        (await page.getByLabel('Message to the CMO').count()) > 0
      ),
      runtimeUnreachable: String(
        (await page.getByText('Runtime unreachable').count()) > 0
      ),
    })
  }

  const summary = {
    brandId,
    email: options.email,
    importResult,
    notes,
    website: options.website,
  }
  writeFileSync(
    resolve(evidenceRoot, 'summary.json'),
    `${JSON.stringify(summary, null, 2)}\n`
  )
  process.stdout.write(
    `${JSON.stringify({ ...summary, captures: notes.length }, null, 2)}\n`
  )
} catch (error) {
  const message =
    error instanceof Error ? (error.stack ?? error.message) : String(error)
  writeFileSync(
    resolve(evidenceRoot, 'drive-error.txt'),
    `${message}\nurl: ${page.url()}\n`
  )
  process.stderr.write(`${message}\n`)
  process.exitCode = 1
} finally {
  await browser.close()
}

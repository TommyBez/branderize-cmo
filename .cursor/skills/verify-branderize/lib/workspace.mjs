const PENDING_SETTLE_MS = 300
const PENDING_GONE_TIMEOUT_MS = 45_000

export const waitForWorkspace = async (page) => {
  await page.locator('h1').first().waitFor({ timeout: 30_000 })
  await page.waitForTimeout(PENDING_SETTLE_MS)
  const pending = page.locator('.navigation-pending')
  if ((await pending.count()) > 0) {
    await pending.first().waitFor({
      state: 'hidden',
      timeout: PENDING_GONE_TIMEOUT_MS,
    })
  }
}

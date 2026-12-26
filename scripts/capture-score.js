export async function captureScore(page, path, heads) {
  const viewport = page.viewportSize()
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  await page.setViewportSize({ ...viewport, height })
  try {
    await page.waitForFunction(count =>
      !document.querySelector('.score-loading-spinner') &&
      document.querySelectorAll('.panel svg .notehead').length === count, heads)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path, scale: 'device', animations: 'disabled' })
  } finally {
    await page.setViewportSize(viewport)
  }
}

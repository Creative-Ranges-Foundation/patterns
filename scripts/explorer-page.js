// Shared steps for the browser checks.
// Moves to a pattern the way Back and Forward do, without reloading the page.
export async function openPattern(page, slug) {
  await page.evaluate(pattern => {
    history.pushState(null, '', '?' + new URLSearchParams({ pattern }))
    dispatchEvent(new PopStateEvent('popstate', { state: null }))
  }, slug)
  await page.waitForFunction(pattern => document.querySelector('.explorer').dataset.slug === pattern, slug)
}
export async function setOption(page, name, value) {
  const more = page.locator('.more')
  if (await more.getAttribute('open') === null) await more.locator('summary').click()
  await more.getByRole('combobox', { name, exact: true }).selectOption(value)
}
export async function setKey(page, name) {
  const label = page.locator('.key-stepper strong')
  for (let i = 0; i < 12 && (await label.textContent()).split(' ')[0] !== name; i++)
    await page.getByRole('button', { name: /^Key up/ }).click()
}
export async function searchLibrary(page, text) {
  if (!await page.locator('dialog.library[open]').count()) await page.locator('.browse').click()
  await page.getByRole('searchbox').fill(text)
  return page.locator('.results button')
}

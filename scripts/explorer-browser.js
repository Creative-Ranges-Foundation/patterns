import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { generate } from '../src/index.js'
const url = process.argv[2] ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  for (const width of [1366, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    p.setDefaultTimeout(8000)
    await p.goto(url)
    const choose = (label, value) => p.getByRole('combobox', { name: label }).selectOption(value)
    const button = (name) => p.getByRole('button', { name, exact: true })
    const ready = async (n) =>
      p.waitForFunction((count) => document.querySelectorAll('.panel .note').length === count, n)
    await ready(21)
    await p.waitForSelector('.tile-slot')
    assert.equal(await p.locator('.tile-slot').count(), 21)
    assert.equal(await p.locator('.groups button').count(), 7)
    const sizes = await p
      .locator('.panel')
      .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect()))
    assert.equal(sizes[0].top === sizes[1].top, width > 1000)
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    await button('Play exercise').click()
    await p.waitForSelector('.pulse-now')
    await p.waitForFunction(() => document.querySelector('.pulse-now')?.textContent === 'E')
    await p.waitForFunction(
      () =>
        document.querySelector('.pulse-now')?.textContent === 'E' &&
        document.querySelectorAll('.note')[1].classList.contains('is-playing'),
    )
    await button('Stop').click()
    assert.equal(await p.locator('.pulse-now').count(), 0)
    await p.locator('.groups button').nth(1).click()
    await p.waitForFunction(() => document.querySelector('.pulse-now')?.textContent === 'D')
    await choose('Key', 'G')
    await ready(21)
    assert.match(await p.locator('.groups').textContent(), /F♯dim/)
    assert.equal(await button('Play exercise').count(), 1)
    await choose('Texture', 'block')
    await p.waitForSelector('.notice')
    assert.equal(await p.locator('.tile-slot').count(), 0)
    await p.locator('summary').click()
    assert.ok(await button('Note·Tiles').isDisabled())
    await p.locator('summary').click()
    await choose('Pattern', 'alberti')
    await choose('Root', 'D')
    await choose('Chord', 'minor')
    await choose('Rhythm', 'rests')
    await button('Faster').click()
    await ready(4)
    await p.reload()
    await ready(4)
    assert.equal(await p.getByRole('spinbutton').inputValue(), '85')
    assert.match(await p.locator('.groups').textContent(), /DmD – A – F – A/)
    for (const label of ['Exercise JSON', 'MusicXML', 'Note·Tiles', 'Timed events']) {
      await p.locator('summary').click()
      const [file] = await Promise.all([p.waitForEvent('download'), button(label).click()])
      const data = await readFile(await file.path(), 'utf8')
      if (label === 'Exercise JSON') assert.equal(generate(JSON.parse(data)).events.length, 8)
      if (label === 'MusicXML') assert.match(data, /<root-step>D/)
      if (label === 'Note·Tiles') assert.equal(JSON.parse(data).bpm, 170)
      if (label === 'Timed events') assert.equal(JSON.parse(data).focusChords[0], 'Dm')
    }
    await button('Reset').click()
    await ready(21)
    await choose('Rhythm', 'eighth-triplet')
    await button('Loop').click()
    await p.locator('.groups button').first().click()
    await p.waitForSelector('.current')
    await p.waitForTimeout(1100)
    assert.equal(await button('Stop').count(), 1)
    await button('Stop').click()
    assert.deepEqual(errors, [])
    console.log(width, 'passed')
    await p.close()
  }
} finally {
  await browser.close()
}

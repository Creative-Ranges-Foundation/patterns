import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { catalogue, wave7, wave8, catalogueAliases } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'
import { captureScore } from './capture-score.js'

const url = process.argv[2] ?? 'http://127.0.0.1:4173'
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [390, 1366]
const collection = process.env.EXPLORER_WAVE === '8' ? 'wave8' : 'wave7'
const wave = collection === 'wave8' ? wave8 : wave7
const bounds = (process.env.EXPLORER_RANGE ?? '1-' + wave.length).split('-').map(Number)
const rows = wave.slice(bounds[0] - 1, bounds[1])
const shots = process.env.EXPLORER_SCREENSHOTS ?? process.env.WAVE7_SCREENSHOTS
const shotIds = new Set(collection === 'wave8'
  ? ['P07-013', 'P07-024', 'P12-018', 'P12-027', 'P13-019']
  : ['P01-032', 'P04-014', 'P08-013', 'P09-014'])
assert.ok(rows.length)
if (shots) await mkdir(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    const options = page.getByRole('combobox', { name: 'Pattern', exact: true })
    const flip = page.getByRole('button', { name: 'Reverse passage' })
    const ready = (heads, accidentals = 0) => page.waitForFunction(({ heads, accidentals }) => {
      const panel = document.querySelector('.panel[aria-busy=false]')
      return panel && !panel.querySelector('.score-loading-spinner') &&
        panel.querySelectorAll('svg .notehead').length === heads &&
        panel.querySelectorAll('svg .accid use').length === accidentals
    }, { heads, accidentals })
    let scenario = 'initial load'
    try {
      const start = performance.now()
      await page.goto(url)
      await ready(21)
      const load = Math.round(performance.now() - start)
      const switches = []
      if (bounds[0] === 1) {
        await page.locator('.browse').click()
        await page.getByRole('combobox', { name: 'Collection' }).selectOption(collection)
        assert.equal(await page.locator('.results button').count(), wave.length)
        await page.getByRole('combobox', { name: 'Collection' }).selectOption('')
        for (const { id, target } of catalogueAliases) {
          const search = page.getByRole('searchbox')
          await search.fill(id)
          assert.equal(await page.locator('.results button').count(), 1, id)
          await page.locator('.results button').click()
          assert.equal(await options.inputValue(), catalogue.find(row => row.id === target).slug, id)
          await page.locator('.browse').click()
        }
        await page.goto(new URL('?pattern=not-a-pattern', url).href)
        await page.getByText('Pattern not found. Showing Diatonic triads.').waitFor()
        for (const [link, slug] of [['p22-058', 'p22-058'], ['P23-056', 'p23-056'],
          ['ratio-5-against-4', 'p22-058'], ['P11-009', 'dominant'], ['p02-009', 'arpeggio']]) {
          await page.goto(new URL('?pattern=' + link, url).href)
          assert.equal(await options.inputValue(), slug, link)
        }
      }
      for (const row of rows) {
        const begin = performance.now()
        await options.selectOption(row.slug)
        for (const reverse of [false, true]) {
          scenario = row.id + (reverse ? ' reverse' : ' forward')
          if (reverse) await flip.click()
          assert.equal(await flip.getAttribute('aria-pressed'), String(reverse))
          const { score, sheet, preview, xml } = build({ ...preset(row), reverse })
          const heads = (score.parts?.flatMap(part => part.events) ?? score.events)
            .reduce((total, event) => total + event.pitches.length, 0)
          await ready(heads, (xml.match(/<accidental>/g) ?? []).length)
          if (!reverse) switches.push(performance.now() - begin)
          if (sheet || preview) await page.locator('.tile-slot').first().waitFor()
          else if (score.parts) await page.locator('.playing-guide__step').first().waitFor()
          assert.equal(await page.locator('main [role="alert"]').count(), 0)
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
          if (shots && shotIds.has(row.id)) {
            await captureScore(page, shots + '/' + row.id + (reverse ? '-reverse-' : '-forward-') + width + '.png', heads)
          }
          if (!reverse && shotIds.has(row.id)) {
            await page.locator('.groups button').first().click()
            await page.locator('.groups button.current').waitFor()
            await page.getByRole('button', { name: 'Stop', exact: true }).click()
          }
        }
      }
      assert.deepEqual(errors, [])
      switches.sort((a, b) => a - b)
      const percentile = p => Math.round(switches[Math.ceil(switches.length * p) - 1])
      console.log(JSON.stringify({ width, first: rows[0].id, last: rows.at(-1).id,
        scores: rows.length * 2, loadMs: load, medianSwitchMs: percentile(0.5), p95SwitchMs: percentile(0.95) }))
    } catch (error) {
      const state = await page.evaluate(() => ({
        pattern: new URLSearchParams(location.search).get('pattern'),
        heads: document.querySelectorAll('.panel svg .notehead').length,
        busy: document.querySelector('.panel[aria-busy]')?.getAttribute('aria-busy'),
        alerts: [...document.querySelectorAll('main [role=alert]')].map(node => node.textContent),
      }))
      throw new Error(width + 'px · ' + scenario + ' · ' + JSON.stringify({ ...state, errors }), { cause: error })
    } finally {
      await page.close()
    }
  }))
} finally {
  await browser.close()
}

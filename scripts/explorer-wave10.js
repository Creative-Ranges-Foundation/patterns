import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { wave10 } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'
import { captureScore } from './capture-score.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const [start, end] = (process.env.EXPLORER_RANGE ?? '1-92').split('-').map(Number)
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [390, 1366]
const shots = process.env.EXPLORER_SCREENSHOTS
const required = { 'P18-025': 'guitar', 'P18-040': 'guitar', 'P18-049': 'guitar',
  'P18-058': 'guitar', 'P21-013': 'violin', 'P21-024': 'cello', 'P21-027': 'violin' }
const samples = new Set(['P18-001', 'P18-018', 'P18-027', 'P18-031', 'P18-033', 'P18-036', 'P18-038',
  'P18-041', 'P18-042', 'P18-045', 'P18-047', 'P18-048', 'P18-051', 'P18-052', 'P18-054', 'P18-056',
  'P18-057', 'P18-059', 'P18-060', 'P21-001', 'P21-003', 'P21-006', 'P21-009', 'P21-010', 'P21-011',
  'P21-012', 'P21-016', 'P21-019', 'P21-020', 'P21-022', 'P21-023', 'P21-025', 'P21-026', 'P21-028',
  'P21-029', 'P21-030', 'P21-032'])
if (shots) await mkdir(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const picker = page.getByRole('combobox', { name: 'Pattern', exact: true })
    const instruments = page.getByRole('combobox', { name: 'Instrument', exact: true })
    const flip = page.getByRole('button', { name: 'Reverse passage' })
    const panel = page.locator('.panel[aria-busy=false]')
    let scenario
    let count = 0
    try {
      await page.goto(new URL('?pattern=p18-001', base).href)
      if (start === 1) {
        assert.equal(await picker.locator('optgroup[label="Finger orders"] option').count(), 24)
        await page.locator('.browse').click()
        const collection = page.getByRole('combobox', { name: 'Collection' })
        for (const [value, count] of [['wave10', 92], ['fingers', 24]]) {
          await collection.selectOption(value)
          assert.equal(await page.locator('.results button').count(), count)
        }
        await page.getByRole('button', { name: 'Close library' }).click()
      }
      for (const row of wave10.slice(start - 1, end)) {
        await picker.selectOption(row.slug)
        const state = preset(row)
        const variants = row.id.startsWith('P21-') ? ['violin', 'viola', 'cello'] : [row.instruments[0]]
        const reason = row.document.pattern.reverseReason
        assert.equal(await flip.isDisabled(), Boolean(reason), row.id)
        if (reason) assert.equal(await flip.getAttribute('title'), reason)
        for (const instrument of variants) {
          if (state.instrument) await instruments.selectOption(instrument)
          for (const reverse of reason ? [false] : [false, true]) {
            scenario = [row.id, instrument, reverse ? 'reverse' : 'forward'].join(' ')
            if ((await flip.getAttribute('aria-pressed')) === 'true' !== reverse) await flip.click()
            const { score, xml } = build({ ...state, instrument: state.instrument && instrument, reverse })
            const heads = score.parts.flatMap(part => part.events).flatMap(event => event.pitches).length
            const accidentals = (xml.match(/<accidental>/g) ?? []).length
            await page.waitForFunction(({ heads, accidentals, width }) => {
              const panel = document.querySelector('.panel[aria-busy=false]')
              const staffs = [...(panel?.querySelectorAll('.score-svg .staff') ?? [])]
              if (!staffs.length || document.documentElement.scrollWidth !== width ||
                  panel.querySelector('.score-loading-spinner') ||
                  panel.querySelectorAll('svg .notehead').length !== heads ||
                  panel.querySelectorAll('svg .accid use').length !== accidentals) return false
              return staffs.every(staff => {
                const lines = staff.querySelectorAll(':scope > path')
                const height = lines.length >= 5 && lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top
                return height >= 35 && height <= 41
              })
            }, { heads, accidentals, width }, { timeout: 60000 })
            assert.ok(await page.locator('.playing-guide__step').count() > 0, scenario)
            if (shots && !reverse) {
              if (required[row.id] === instrument)
                await captureScore(page, shots + '/' + row.id + '-' + instrument + '-' + width + '.png', heads)
              if (width === 1366 && (samples.has(row.id) || required[row.id]) &&
                  (instrument === required[row.id] || instrument === variants[0] || ['P21-028', 'P21-023'].includes(row.id))) {
                await mkdir(shots + '/review', { recursive: true })
                await panel.screenshot({ path: shots + '/review/' + row.id + '-' + instrument + '.png', scale: 'css' })
              }
            }
            count++
          }
        }
      }
      assert.deepEqual(errors, [])
      console.log(JSON.stringify({ width, start, end, scores: count }))
    } catch (error) {
      throw new Error(width + 'px · ' + scenario, { cause: error })
    }
  }))
} finally {
  await browser.close()
}

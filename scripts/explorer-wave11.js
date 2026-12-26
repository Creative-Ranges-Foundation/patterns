import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { wave11 } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'
import { captureScore } from './capture-score.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const [first, last] = (process.env.EXPLORER_RANGE ?? '1-79').split('-').map(Number)
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [390, 1366]
const dir = process.env.EXPLORER_SCREENSHOTS
const required = new Set('P19-010 P19-019 P19-037 P20-020 P20-036 P20-039 P20-040'.split(' '))
const samples = new Set(('P19-001 P19-002 P19-005 P19-008 P19-012 P19-015 P19-022 P19-025 P19-028 ' +
  'P19-029 P19-033 P19-036 P20-001 P20-004 P20-005 P20-011 P20-012 P20-013 P20-014 P20-015 P20-018 ' +
  'P20-019 P20-021 P20-022 P20-024 P20-025 P20-027 P20-028 P20-029 P20-030 P20-033 P20-034 ' +
  'P20-035 P20-037 P20-038 P20-041 P20-042').split(' '))
if (dir) await mkdir(dir + '/review', { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const picker = page.getByRole('combobox', { name: 'Pattern', exact: true })
    const reverseButton = page.getByRole('button', { name: 'Reverse passage' })
    const panel = page.locator('.panel[aria-busy=false]')
    let scenario
    let count = 0
    try {
      await page.goto(new URL('?pattern=' + wave11[first - 1].slug, base).href)
      if (first === 1) {
        await page.locator('.browse').click()
        await page.getByRole('combobox', { name: 'Collection' }).selectOption('wave11')
        assert.equal(await page.locator('.results button').count(), 79)
        await page.getByRole('button', { name: 'Close library' }).click()
      }
      for (const row of wave11.slice(first - 1, last)) {
        await picker.selectOption(row.slug)
        const state = preset(row)
        const voice = row.instruments[0] === 'voice'
        const variants = voice ? ['high', 'low'] : state.instrument ? row.instruments : [undefined]
        const reason = row.document.pattern.reverseReason
        assert.equal(await reverseButton.isDisabled(), Boolean(reason), row.id)
        if (reason) assert.equal(await reverseButton.getAttribute('title'), reason)
        for (const instrument of variants) {
          if (instrument) await page.getByRole('combobox', { name: voice ? 'Voice' : 'Instrument', exact: true }).selectOption(instrument)
          for (const reverse of reason ? [false] : [false, true]) {
            scenario = [row.id, instrument, reverse ? 'reverse' : 'forward'].filter(Boolean).join(' ')
            if (((await reverseButton.getAttribute('aria-pressed')) === 'true') !== reverse) await reverseButton.click()
            const { score, xml } = build({ ...state, instrument, reverse })
            const heads = score.parts.flatMap(part => part.events).flatMap(event => event.pitches).length
            const accidentals = (xml.match(/<accidental>/g) ?? []).length
            await page.waitForFunction(({ heads, accidentals, width }) => {
              const panel = document.querySelector('.panel[aria-busy=false]')
              const staves = [...(panel?.querySelectorAll('.score-svg .staff') ?? [])]
              return staves.length && !panel.querySelector('.score-loading-spinner') &&
                panel.querySelectorAll('svg .notehead').length === heads &&
                panel.querySelectorAll('svg .accid use').length === accidentals &&
                document.documentElement.scrollWidth === width && staves.every(staff => {
                  const lines = staff.querySelectorAll(':scope > path')
                  const height = lines.length >= 5 && lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top
                  return height >= 35 && height <= 41
                })
            }, { heads, accidentals, width }, { timeout: 18000 })
            assert.ok(await page.locator('.playing-guide__step').count() > 0, scenario)
            if (dir && !reverse) {
              if (required.has(row.id) && instrument === variants[0])
                await captureScore(page, `${dir}/${row.id}-${width}.png`, heads)
              if (width === 1366 && (required.has(row.id) || samples.has(row.id)) &&
                  (instrument === variants[0] || ['P20-034', 'P20-035'].includes(row.id)))
                await panel.screenshot({ path: `${dir}/review/${row.id}-${instrument ?? 'piano'}.png`, scale: 'css' })
            }
            count++
          }
        }
      }
      assert.deepEqual(errors, [])
      console.log({ width, first, last, scores: count })
    } catch (error) {
      const measured = await page.evaluate(() => {
        const panel = document.querySelector('.panel')
        return { url: location.search, width: document.documentElement.scrollWidth,
          heads: panel?.querySelectorAll('svg .notehead').length,
          accidentals: panel?.querySelectorAll('svg .accid use').length,
          staffHeights: [...(panel?.querySelectorAll('.score-svg .staff') ?? [])].map(staff => {
            const lines = staff.querySelectorAll(':scope > path')
            return lines.length && lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top
          }),
        }
      })
      throw new Error(width + 'px · ' + scenario + ' · ' + JSON.stringify(measured), { cause: error })
    }
  }))
} finally {
  await browser.close()
}

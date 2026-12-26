import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { catalogue, wave9 } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'
import { isUnpitched, techniqueLabels, techniqueMarks } from '../src/fretted.js'
import { captureScore } from './capture-score.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const staffAudit = process.argv.includes('--staff')
const all = staffAudit ? catalogue.filter(row => !row.document.exercise.task && !['rudiment', 'voices'].includes(row.document.pattern.operation)) : wave9
const [start, end] = (process.env.EXPLORER_RANGE ?? '1-' + all.length).split('-').map(Number)
const rows = all.slice(start - 1, end)
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [390, 1366]
const shots = process.env.EXPLORER_SCREENSHOTS
const shotIds = new Set(['P14-048', 'P15-037', 'P16-021', 'P17-022', 'P17-032'])
if (shots) await mkdir(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({
      viewport: { width, height: 930 }, deviceScaleFactor: 2, reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
    const pattern = page.getByRole('combobox', { name: 'Pattern', exact: true })
    const instrument = page.getByRole('combobox', { name: 'Instrument', exact: true })
    const flip = page.getByRole('button', { name: 'Reverse passage' })
    const staffSizes = []
    let count = 0
    let scenario = 'loading'
    try {
      await page.goto(new URL('?pattern=' + rows[0].slug, base).href)
      if (!staffAudit && start === 1) {
        await page.locator('.browse').click()
        await page.getByRole('combobox', { name: 'Collection' }).selectOption('wave9')
        assert.equal(await page.locator('.results button').count(), 97)
        await page.getByRole('button', { name: 'Close library' }).click()
      }
      for (const row of rows) {
        await pattern.selectOption(row.slug)
        const state = preset(row)
        const variants = staffAudit || !row.instruments.includes('ukulele')
          ? [state.instrument] : [state.instrument, state.instrument === 'ukulele' ? 'guitar' : 'ukulele']
        for (const choice of variants) {
          if (choice && await instrument.count() && await instrument.inputValue() !== choice)
            await instrument.selectOption(choice)
          for (const reverse of staffAudit ? [false] : [false, true]) {
            scenario = [row.id, choice, reverse ? 'reverse' : 'forward'].filter(Boolean).join(' ')
            if ((await flip.getAttribute('aria-pressed') === 'true') !== reverse) await flip.click()
            const { score, xml } = build({ ...state, instrument: choice, reverse })
            const events = score.parts?.flatMap(part => part.events) ?? score.events
            const heads = events.reduce((total, event) => total + event.pitches.length + Number(isUnpitched(event.technique)), 0)
            const accidentals = (xml.match(/<accidental>/g) ?? []).length
            await page.waitForFunction(({ heads, accidentals }) => {
              const panel = document.querySelector('.panel[aria-busy=false]')
              if (!panel || panel.querySelector('.score-loading-spinner') ||
                  panel.querySelectorAll('svg .notehead').length !== heads ||
                  panel.querySelectorAll('svg .accid use').length !== accidentals) return false
              // A narrow complete bar can trigger one more layout at full staff height.
              const staff = panel.querySelector('.score-svg .staff')
              const lines = staff?.querySelectorAll(':scope > path')
              if (!lines || lines.length < 5) return false
              return lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top >= 35
            }, { heads, accidentals })
            const metrics = await page.evaluate(() => {
              const sizes = [...document.querySelectorAll('.score-svg .staff')].flatMap(staff => {
                const lines = [...staff.querySelectorAll(':scope > path')].slice(0, 5)
                return lines.length === 5
                  ? [lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top] : []
              })
              return {
                sizes,
                systems: [...document.querySelectorAll('.score-system')].map(system => system.querySelectorAll('g.measure').length),
                text: document.querySelector('.panel .score-stage').textContent,
                width: document.documentElement.scrollWidth,
              }
            })
            assert.ok(metrics.sizes.length && metrics.sizes.every(height => height >= 35 && height <= 41),
              scenario + ' staff heights ' + metrics.sizes.join(', '))
            staffSizes.push(...metrics.sizes)
            assert.equal(metrics.width, width, scenario)
            assert.equal(await page.locator('main [role="alert"]').count(), 0)
            assert.doesNotMatch(metrics.text, /[A-G](?:♯|♭)?Maj7\b/)
            if (row.id === 'P07-013' && width === 1366) assert.equal(metrics.systems[0], 4)
            if (['P07-018', 'P12-008'].includes(row.id))
              assert.deepEqual(await page.locator('.groups strong').allTextContents(), Array(4).fill(row.id === 'P07-018' ? 'C7' : 'C'))
            if (!staffAudit) {
              const techniques = new Set(events.map(event => event.technique).filter(Boolean))
              for (const technique of techniques) {
                if (techniqueMarks[technique]) assert.ok(metrics.text.includes(techniqueMarks[technique]), scenario)
                assert.ok(await page.locator('.playing-guide__step[aria-label="' + techniqueLabels[technique] + '"]').count(),
                  scenario + ' ' + technique)
              }
              if (choice === 'ukulele') {
                const label = await page.locator('.chord-shape').first().getAttribute('aria-label')
                assert.equal((label.match(/String /g) ?? []).length, 4, scenario)
                assert.match(label, /String 4 \(G\)/)
              }
              if (shots && shotIds.has(row.id) && choice === state.instrument)
                await captureScore(page, shots + '/' + row.id + (reverse ? '-reverse-' : '-forward-') + width + '.png', heads)
              if (!reverse && shotIds.has(row.id)) {
                await page.locator('.groups button').first().click()
                await page.locator('.groups button.current').waitFor()
                await page.getByRole('button', { name: 'Stop', exact: true }).click()
              }
            }
            count++
          }
        }
      }
      assert.deepEqual(errors, [])
      console.log(JSON.stringify({ width, first: rows[0].id, last: rows.at(-1).id, scores: count,
        minStaff: Math.min(...staffSizes), maxStaff: Math.max(...staffSizes) }))
    } catch (error) {
      throw new Error(width + 'px · ' + scenario + ' · ' + errors.join(', '), { cause: error })
    } finally {
      await page.close()
    }
  }))
} finally {
  await browser.close()
}

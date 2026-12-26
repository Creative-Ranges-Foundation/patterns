import { checkVoices } from './explorer-voices.js'
import { checkRudiments } from './explorer-rudiments.js'
import { build, preset } from '../explorer/model.js'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { pilot, catalogue, wave4 } from '../catalogue/index.js'
import { generate } from '../src/index.js'
const url = process.argv[2] ?? 'http://127.0.0.1:4173'
const mode = process.argv[3]
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [1366, 390]
assert.ok(widths.every(width => [1366, 390].includes(width)), 'Explorer widths are 390 and 1366')
const [start, end] = (process.env.EXPLORER_RANGE ?? '1-54').split('-').map(Number)
assert.ok(Number.isInteger(start) && Number.isInteger(end) && start >= 1 && start <= end && end <= 54)
const range = [start - 1, end]
const shotFolder = process.env.PATTERN_SCREENSHOTS
if (shotFolder) await mkdir(shotFolder, { recursive: true })
const shotNames = {
  'P14-005': 'bass',
  'P15-006': 'keyboard',
  'P16-007': 'strumming',
  'P17-014': 'fingerpicking',
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const legacy = async (width) => {
    const p = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    p.setDefaultTimeout(30000)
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
    const flip = button('Reverse passage')
    await flip.click()
    assert.equal(await button('Play exercise').count(), 1)
    await p.waitForSelector('.tile-guide')
    await ready(21)
    assert.match(await p.locator('.groups button').first().textContent(), /BdimF D B/)
    await p.reload()
    await ready(21)
    assert.equal(await flip.getAttribute('aria-pressed'), 'true')
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    await p.waitForSelector('.tile-slot')
    await button('Play exercise').click()
    await p.waitForFunction(() => document.querySelector('.pulse-now')?.textContent === 'F')
    await flip.click()
    await ready(21)
    assert.match(await p.locator('.groups button').first().textContent(), /CC E G/)
    await choose('Key', 'G')
    await ready(21)
    assert.match(await p.locator('.groups').textContent(), /F♯dim/)
    assert.equal(await button('Play exercise').count(), 1)
    await choose('Texture', 'block')
    await p.waitForSelector('.notice')
    assert.equal(await p.locator('.tile-slot').count(), 0)
    await p.locator('header summary').click()
    assert.ok(await button('Note·Tiles').isDisabled())
    await p.locator('header summary').click()
    await choose('Pattern', 'alberti')
    await choose('Root', 'D')
    await choose('Chord', 'minor')
    await choose('Rhythm', 'p22-014')
    await p.waitForSelector('.tile-guide')
    await ready(4)
    await button('Play exercise').click()
    await p.waitForSelector('.pulse-now')
    await button('Stop').click()
    await choose('Rhythm', 'rests')
    await button('Faster').click()
    await ready(4)
    await p.reload()
    await ready(4)
    assert.equal(await p.getByRole('spinbutton').inputValue(), '85')
    assert.match(await p.locator('.groups').textContent(), /DmD – A – F – A/)
    await flip.click()
    await ready(4)
    assert.match(await p.locator('.groups').textContent(), /Dm– A – F – A – D/)
    for (const label of ['Exercise JSON', 'MusicXML', 'Note·Tiles', 'Timed events']) {
      await p.locator('header summary').click()
      const [file] = await Promise.all([p.waitForEvent('download'), button(label).click()])
      assert.match(file.suggestedFilename(), /_rev\./)
      const data = await readFile(await file.path(), 'utf8')
      if (label === 'Exercise JSON') assert.deepEqual(generate(JSON.parse(data)).events[0].pitches, [])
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
    const open = () => p.locator('.browse').click()
    await open()
    const results = p.locator('.results button')
    assert.equal(await results.count(), catalogue.length)
    await choose('Collection', 'wave1')
    assert.equal(await results.count(), 89)
    for (const [name, count] of Object.entries({
      P22: 60,
      wave3: 25,
      wave4: 54,
      P14: 15,
      P15: 15,
      P16: 12,
      P17: 12,
      wave2: 36,
      P08: 22,
      P09: 23,
      P10: 25,
      P11: 15,
    })) {
      await choose('Collection', name)
      assert.equal(await results.count(), count)
    }
    await choose('Collection', 'P06')
    assert.equal(await results.count(), 26)
    await choose('Collection', 'P01')
    assert.equal(await results.count(), 42)
    await choose('Collection', 'pilot')
    assert.equal(await results.count(), 12)
    await choose('Reference chord', 'Dm')
    assert.equal(await results.count(), 3)
    await choose('Chord relationship', 'focus')
    assert.equal(await results.count(), 2)
    assert.doesNotMatch(await p.locator('.results').textContent(), /Diatonic triads/)
    await choose('Reference chord', '')
    const search = p.getByRole('searchbox')
    await search.fill('five fingers')
    assert.equal(await results.count(), 1)
    await search.fill('')
    for (const [i, row] of pilot.entries()) {
      if (i) await open()
      await results.nth(i).click()
      const expectedSlots = (reverse) => {
        const { sheet, preview } = build({ ...preset(row), reverse })
        return (sheet ?? preview).items.length
      }
      const count = row.reference.notes.filter((note) => note !== '-').length
      await ready(count)
      await p.waitForSelector('.tile-slot')
      assert.equal(await p.locator('.tile-slot').count(), expectedSlots(false), row.name)
      assert.ok((await p.locator('.track').textContent()).includes(row.id))
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      await flip.click()
      await ready(count)
      await p.waitForSelector('.tile-slot')
      assert.equal(await p.locator('.tile-slot').count(), expectedSlots(true), row.name)
    }
    await open()
    await choose('Collection', '')
    for (const id of [
      'P01-021',
      'P02-012',
      'P03-009',
      'P04-009',
      'P05-011',
      'P06-004',
      'P06-025',
      'P06-026',
      'P06-027',
      'P08-002',
      'P09-020',
      'P10-010',
      'P11-013',
      'P22-014',
      'P22-018',
      'P22-029',
      'P22-040',
    ]) {
      await search.fill(id)
      assert.equal(await results.count(), 1)
      await results.first().click()
      const row = catalogue.find((item) => item.id === id)
      await ready(row.reference.notes.length)
      await p.waitForSelector('.tile-slot')
      assert.ok((await p.locator('.track').textContent()).includes(id))
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
      await flip.click()
      await ready(row.reference.notes.length)
      if (['P06-025', 'P06-026', 'P06-027'].includes(id)) {
        const last = row.reference.notes
          .slice(-3)
          .reverse()
          .map((note) => note[0])
          .join(' ')
        assert.equal(await p.locator('.groups button').first().textContent(), 'Bdim' + last)
      }
      await open()
    }
    await choose('Collection', 'wave4')
    await search.fill('')
    assert.equal(await results.count(), 54)
    for (const [i, row] of wave4.slice(...range).entries()) {
      if (i) await open()
      await search.fill(row.id)
      assert.equal(await results.count(), 1)
      await results.first().click()
      assert.equal(await p.getByRole('combobox', { name: 'Key' }).locator('option').count(), 12)
      for (const name of ['Chord', 'Scale', 'Rhythm'])
        assert.equal(await p.getByRole('combobox', { name }).count(), 0)
      const count = row.reference.parts.flatMap((part) => part.bars.flat())
        .reduce((n, e) => n + (e.endsWith(':-') ? 0 : e.split(':')[1].split('+').length), 0)
      const groups = p.locator('.groups strong')
      const bass = row.id.startsWith('P14')
      const screenshot = async (direction) => {
        if (shotFolder && shotNames[row.id])
          await p.screenshot({ path: shotFolder + '/' + shotNames[row.id] + '-' + direction + '-' + width + '.png',
            fullPage: true, scale: 'device' })
      }
      for (const reverse of [false, true]) {
        if (reverse) await flip.click()
        await ready(count)
        assert.equal(await p.locator('.track').textContent().then((t) => t.includes(row.id)), true)
        const { score } = build({ ...preset(row), reverse })
        assert.deepEqual(await groups.allTextContents(), score.occurrences.map((o) =>
          o.chord.replaceAll('#', '♯').replace(/([A-G])b/g, '$1♭')), row.id)
        if (bass) await p.waitForSelector('.tile-guide')
        else {
          assert.equal(await p.locator('.playing-guide__bar').count(), score.occurrences.length)
          assert.equal(await p.locator('.chord-shape').count(), score.instrument === 'guitar' ? score.occurrences.length : 0)
        }
        assert.equal(await p.locator('.notice, main [role="alert"]').count(), 0)
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, row.id)
        if (!reverse || row.id === 'P16-007') await screenshot(reverse ? 'reverse' : 'forward')
        if (shotNames[row.id] && (!reverse || row.id === 'P16-007')) {
          await p.locator('.groups button').first().click()
          await p.waitForSelector('.panel .reader-note.is-playing')
          if (bass) await p.waitForSelector('.pulse-now')
          else {
            await p.waitForSelector('.playing-guide__step[aria-current=step]')
            const first = await p.evaluate(() =>
              document.querySelector('.playing-guide__step[aria-current=step]').style.gridColumn)
            await p.waitForFunction((column) =>
              document.querySelector('.playing-guide__step[aria-current=step]')?.style.gridColumn !== column &&
              Boolean(document.querySelector('.playing-guide__step[aria-current=step]')), first)
          }
          await button('Stop').click()
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(width, 'passed for the legacy checks and Wave 4 entries', start, 'through', Math.min(end, 54))
    await p.close()
  }
  await Promise.all(widths.flatMap(width => [
    ...(!mode || mode === '--legacy' ? [legacy(width)] : []),
    ...(!mode || mode === '--wave5' ? [checkRudiments(browser, url, width, range)] : []),
    ...(!mode || mode === '--wave6' ? [checkVoices(browser, url, width, range)] : []),
  ]))
} finally {
  await browser.close()
}

import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { kit, wave6, catalogue, catalogueAliases } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'

const shots = process.env.WAVE6_SCREENSHOTS
const shotIds = ['P22-010', 'P22-056', 'P22-058', 'P23-054', 'P23-056']
if (shots) await mkdir(shots, { recursive: true })

export async function checkVoices(browser, url, width, range) {
  const p = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
  p.setDefaultTimeout(30000)
  const errors = []
  p.on('pageerror', error => errors.push(error.message))
  p.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  const button = name => p.getByRole('button', { name, exact: true })
  const pattern = p.getByRole('combobox', { name: 'Pattern', exact: true })
  const guide = p.getByRole('region', { name: 'Percussion voices by bar' })
  const flip = button('Reverse passage')
  let scenario = 'Library'
  try {
    await p.goto(url)
    await p.locator('.browse').click()
    const collection = p.getByRole('combobox', { name: 'Collection' })
    const results = p.locator('.results button')
    const search = p.getByRole('searchbox')
    await collection.selectOption('wave6')
    assert.equal(await results.count(), wave6.length)
    await collection.selectOption('kit')
    assert.equal(await results.count(), kit.length)
    await collection.selectOption('')
    for (const { id, target, name } of catalogueAliases) {
      await search.fill(id)
      assert.equal(await results.count(), 1, id)
      const destination = catalogue.find(row => row.id === target)
      await results.first().click()
      assert.equal(await pattern.inputValue(), destination.slug, id)
      await p.locator('.browse').click()
      await search.fill(name)
      assert.ok((await results.allTextContents()).some(text => text.startsWith(destination.name)), name)
    }
    await collection.selectOption('wave6')
    const rows = wave6.slice(...range)
    assert.ok(rows.length)
    await search.fill(rows[0].id)
    await results.first().click()
    for (const [i, row] of rows.entries()) {
      if (i) await pattern.selectOption(row.slug)
      const tempo = p.getByRole('spinbutton', { name: 'Tempo' })
      assert.equal(Number(await tempo.inputValue()), row.document.exercise.bpm)
      for (const name of ['Key', 'Root', 'Chord', 'Scale', 'Rhythm'])
        assert.equal(await p.getByRole('combobox', { name, exact: true }).count(), 0)
      for (const reverse of [false, true]) {
        scenario = row.id + (reverse ? ' reversed' : ' forward')
        if (reverse) await flip.click()
        assert.equal(await flip.getAttribute('aria-pressed'), String(reverse))
        const { score } = build({ ...preset(row), reverse })
        const heads = score.events.reduce((sum, e) => sum + (!e.rest ? 1 + (e.graces?.length ?? 0) : 0), 0)
        const tuplets = score.events.filter(e => e.tuplet === 'start').length
        const bars = guide.locator('.sticking-guide__bar')
        await p.waitForFunction(({ heads, tuplets }) =>
          !document.querySelector('.score-loading-spinner') &&
          document.querySelectorAll('.panel svg .notehead').length === heads &&
          document.querySelectorAll('.panel svg .tupletNum').length === tuplets, { heads, tuplets }, { polling: 50 })
        assert.equal(await bars.count(), score.bars.length)
        assert.equal(await guide.locator('.sticking-guide__stroke').count(), heads)
        for (let bar = 0; bar < score.bars.length; bar++)
          assert.equal(await bars.nth(bar).locator('.sticking-guide__row').count(), score.voices.length + 1)
        assert.equal(await p.locator('.groups button').count(), score.bars.length)
        assert.equal(await p.locator('.notice, main [role="alert"]').count(), 0)
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
        if (width === 390) assert.ok(await guide.evaluate(el =>
          el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === 'auto'))
        if (shots && shotIds.includes(row.id)) {
          await p.getByText('Rendering score', { exact: false }).first().waitFor({ state: 'hidden' })
          await p.screenshot({ path: shots + '/' + row.id + (reverse ? '-reverse-' : '-forward-') + width + '.png',
            fullPage: true, scale: 'device' })
        }
        if (row.id === 'P22-058' || row.id === 'P23-054') {
          await button('Loop').click()
          await p.locator('.groups button').first().click()
          const playhead = guide.locator('.sticking-guide__playhead')
          await playhead.first().waitFor()
          assert.equal(await playhead.count(), score.voices.length)
          const initial = await playhead.first().evaluate(el => el.style.left)
          await p.waitForFunction(initial => {
            const lines = [...document.querySelectorAll('.sticking-guide__playhead')]
            return lines.length > 0 && lines.every(line => line.style.left === lines[0].style.left) &&
              lines[0].style.left !== initial
          }, initial)
          await guide.locator('[aria-current=step]').first().waitFor()
          await button('Stop').click()
          await button('Loop').click()
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(width, 'passed all Wave 6 checks for', rows[0].id, 'through', rows.at(-1).id)
  } catch (error) {
    throw new Error(width + 'px · ' + scenario, { cause: error })
  } finally {
    await p.close()
  }
}

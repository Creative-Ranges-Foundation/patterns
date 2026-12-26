import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { wave5 } from '../catalogue/index.js'
import { build, preset } from '../explorer/model.js'
import { stickingText } from '../explorer/sticking.js'

const screenshots = process.env.RUDIMENT_SCREENSHOTS
const forwardShots = ['P23-007', 'P23-019', 'P23-023', 'P23-040']
if (screenshots) await mkdir(screenshots, { recursive: true })

export async function checkRudiments(browser, url, width, range) {
  const p = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2 })
  p.setDefaultTimeout(10000)
  const errors = []
  let scenario
  p.on('pageerror', (error) => errors.push(error.message))
  p.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  try {
    const open = () => p.locator('.browse').click()
    const button = (name) => p.getByRole('button', { name, exact: true })
    const flip = button('Reverse passage')
    const collection = p.getByRole('combobox', { name: 'Collection' })
    const results = p.locator('.results button')
    const search = p.getByRole('searchbox')
    await p.goto(url)
    await open()
    for (const key of ['P23', 'wave5']) {
      await collection.selectOption(key)
      assert.equal(await results.count(), key === 'P23' ? 53 : 40)
    }
    const rows = wave5.slice(...range)
    assert.ok(rows.length)
    await search.fill(rows[0].id)
    assert.equal(await results.count(), 1)
    await results.first().click()
    const pattern = p.getByRole('combobox', { name: 'Pattern', exact: true })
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
        const hands = score.events.flatMap(e => e.hand ? [...(e.graces ?? []).map(g => g.hand), e.hand] : [])
        await p.waitForFunction((expected) => {
          if (document.querySelector('.score-loading-spinner')) return false
          const labels = Array.from(document.querySelectorAll('.panel svg .fing'), el => el.textContent.trim())
          return labels.join('') === expected
        }, hands.join(''), { polling: 50 })
        const labelBoxes = await p.locator('.panel svg .fing text').evaluateAll(nodes => nodes.map(node => {
          const svg = node.ownerSVGElement.getBoundingClientRect()
          const { x, y, width, height } = node.getBoundingClientRect()
          return { x, y, width, height, inside: y >= svg.top && y + height <= svg.bottom }
        }))
        assert.equal(labelBoxes.length, hands.length, row.id)
        for (const [j, a] of labelBoxes.entries()) {
          assert.ok(a.inside && a.width > 0 && a.height > 0, row.id)
          assert.ok(!labelBoxes.slice(j + 1).some(b =>
            a.x < b.x + b.width && b.x < a.x + a.width &&
            a.y < b.y + b.height && b.y < a.y + a.height), row.id + ' sticking collision')
        }

        assert.equal(await p.locator('.sticking-guide__bar').count(), 2, row.id)
        assert.equal(await p.locator('.sticking-guide__stroke').count(), hands.length, row.id)
        const groups = [...new Set(score.events.map(e => e.group))]
        assert.deepEqual(await p.locator('.groups button span').allTextContents(), groups.map(group =>
          score.events.filter(e => e.group === group).map(stickingText).join(' ')), row.id)
        assert.equal(await p.locator('.notice, main [role="alert"]').count(), 0)
        assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, row.id)
        assert.ok(await p.locator('.sticking-guide__scroll').evaluate(el =>
          el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === 'auto'))

        if (screenshots && (reverse ? row.id === 'P23-036' : forwardShots.includes(row.id))) {
          await p.locator('.score-loading-spinner').waitFor({ state: 'hidden' })
          await p.screenshot({ path: screenshots + '/' + row.id + (reverse ? '-reverse-' : '-forward-') + width + '.png',
            fullPage: true, scale: 'device' })
        }
        if (reverse ? row.id === 'P23-036' : row.id === 'P23-007') {
          await button('Loop').click()
          await p.locator('.groups button').first().click()
          const active = '.sticking-guide__stroke[aria-current=step]'
          await p.waitForSelector(active)
          const first = await p.locator(active).evaluate(el => el.style.left)
          await p.waitForFunction(({ selector, initial }) =>
            [...document.querySelectorAll(selector)].some(el => el.style.left !== initial),
          { selector: active, initial: first })
          await button('Stop').click()
          await button('Loop').click()
        }
      }
    }
    assert.deepEqual(errors, [])
    console.log(width, 'passed forward and reverse for', rows[0].id, 'through', rows.at(-1).id)
  } catch (error) {
    throw new Error(width + 'px · ' + scenario, { cause: error })
  } finally {
    await p.close()
  }
}

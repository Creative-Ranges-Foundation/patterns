import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { wave12 } from '../catalogue/index.js'
import { generateTask } from '../src/index.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [390, 1366]
const [first, last] = (process.env.EXPLORER_RANGE ?? '1-54').split('-').map(Number)
const shots = process.env.EXPLORER_SCREENSHOTS
const required = new Set([2, 12, 19, 22, 34, 46])
if (shots) await mkdir(shots, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  await Promise.all(widths.map(async width => {
    const page = await browser.newPage({ viewport: { width, height: 930 }, deviceScaleFactor: 2, acceptDownloads: true })
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const panel = page.getByRole('region').filter({ has: page.locator('#task-title') })
    let count = 0
    for (const row of wave12.slice(first - 1, last)) {
      await page.goto(new URL('?pattern=' + row.slug, base).href)
      await page.getByRole('heading', { name: row.name, exact: true, level: 1 }).waitFor()
      if (row === wave12[0]) {
        await page.locator('.browse').press('Enter')
        const library = page.getByRole('dialog')
        await library.getByRole('combobox', { name: 'Family' }).selectOption('P24')
        assert.equal(await library.locator('.results button').count(), 54)
        const cards = await library.locator('.results').innerHTML()
        for (const { document } of wave12) {
          const lesson = document.exercise.task
          for (const answer of [lesson.answer, ...lesson.variants.map(variant => variant.answer)])
            assert.ok(!cards.includes(answer.text), document.pattern.id)
        }
        await library.getByRole('button', { name: 'Close library' }).press('Enter')
      }
      const play = panel.getByRole('button', { name: 'Play', exact: true })
      await play.focus()
      await page.keyboard.press('Enter')
      const stop = panel.getByRole('button', { name: 'Stop', exact: true })
      await stop.waitFor()
      await stop.press('Enter')
      await panel.getByRole('button', { name: 'Replay', exact: true }).waitFor()
      const input = row.document
      for (let i = 0; i <= input.exercise.task.variants.length; i++) {
        const task = generateTask(input, i)
        const problem = width + ' ' + row.id + ' attempt ' + (i + 1)
        const before = await panel.innerHTML()
        assert.ok(!(await panel.textContent()).includes(task.answer.text), problem)
        if (task.answer.criteria) assert.ok(!before.includes(task.answer.criteria), problem)
        assert.equal(await panel.getByRole('button', { name: 'Download answer sheet' }).count(), 0, problem)
        assert.ok(!new URL(page.url()).search.includes(task.answer.choice ?? '##'), problem)
        if (!task.notation) assert.equal(await panel.locator('.notation-scroll').count(), 0, problem)
        assert.equal(await page.locator('.story, .shape').count(), 0, problem)
        assert.equal(await panel.getByRole('button', { name: 'Reveal', exact: true }).isDisabled(), true)
        const downloading = page.waitForEvent('download')
        await panel.getByRole('button', { name: 'Download learner sheet' }).press('Enter')
        const download = await downloading
        assert.equal(download.suggestedFilename(), row.id + (i ? '-' + (i + 1) : '') + '-learner.musicxml')
        const xml = await readFile(await download.path(), 'utf8')
        assert.ok(!xml.includes(task.answer.text), problem)
        if (!task.notation) assert.doesNotMatch(xml, /<pitch>|<unpitched>|<harmony>/, problem)
        const picture = i === 0 && shots && required.has(Number(row.id.slice(-3)))
        if (picture) await page.screenshot({ path: `${shots}/${row.slug}-${width}-before.png`, fullPage: true })
        const chosen = task.choices && (i === 1 ? task.choices.find(choice => choice !== task.answer.choice) : task.answer.choice)
        if (chosen) {
          const radio = panel.getByRole('radio', { name: chosen, exact: true })
          await radio.focus()
          await page.keyboard.press('Space')
        } else await panel.getByRole('button', { name: 'I’ve answered' }).press('Enter')
        await panel.getByRole('button', { name: 'Reveal', exact: true }).press('Enter')
        for (const _ of task.answer.stages) {
          assert.ok(!(await panel.textContent()).includes(task.answer.text), problem)
          await panel.getByRole('button', { name: 'Reveal more', exact: true }).press('Enter')
        }
        const result = panel.locator('.task-result[role="status"]')
        assert.ok((await result.textContent()).includes(task.answer.text), problem)
        assert.equal(await result.evaluate(node => node === document.activeElement), true, problem)
        if (chosen) assert.equal(await result.locator('strong').textContent(), i === 1 ? 'Incorrect.' : 'Correct.')
        if (i === 0) await panel.locator('svg .note').first().waitFor()
        if (picture) await page.screenshot({ path: `${shots}/${row.slug}-${width}-after.png`, fullPage: true })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), problem)
        if (i === 0) {
          await panel.getByRole('button', { name: 'Retry' }).press('Enter')
          assert.equal(await result.count(), 0, problem)
          assert.equal(await panel.locator('#task-title').evaluate(node => node === document.activeElement), true, problem)
        }
        if (i < input.exercise.task.variants.length)
          await panel.getByRole('button', { name: 'Another' }).press('Enter')
        count++
      }
      console.log(width + 'px · ' + row.id + ' passed')
    }
    assert.deepEqual(errors, [])
    console.log(`${width}px · ${count} attempts, P24-${first} to P24-${last}`)
    await page.close()
  }))
} finally {
  await browser.close()
}

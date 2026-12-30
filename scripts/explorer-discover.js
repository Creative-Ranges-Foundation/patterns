import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { catalogue } from '../catalogue/index.js'
import stories from '../catalogue/stories.json' with { type: 'json' }
import { hasKey, keyName } from '../explorer/discover.js'
import { keysFor, preset } from '../explorer/model.js'
import { sampleNotation } from '../player/notation-browser.js'
import { generateTask } from '../src/index.js'
import { openPattern, searchLibrary } from './explorer-page.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const widths = process.env.EXPLORER_WIDTH ? [Number(process.env.EXPLORER_WIDTH)] : [320, 390, 1366]
const shots = process.env.EXPLORER_SCREENSHOTS
if (shots) await mkdir(shots, { recursive: true })

const rows = new Map(catalogue.map(row => [row.id, row]))
const isTask = row => Boolean(row.document.exercise.task)
const patternsOf = story => story.patterns.map(id => rows.get(id))
const find = test => stories.find(story => test(patternsOf(story), story))
const triads = rows.get('P06-001')
const told = new Set(stories.flatMap(story => story.patterns))
const untold = catalogue.find(row => !told.has(row.id))
const single = find(patterns => patterns.length === 1 && !isTask(patterns[0]))
const moving = find(patterns => patterns.length > 1 && patterns.slice(0, 2).every(row => hasKey(preset(row))))
const heard = find((patterns, story) => story.hear && story.who && !isTask(patterns[0]))
const fixed = rows.get('P18-001')
const rudiment = rows.get('P23-016')
const listening = find(patterns => patterns.length > 1 &&
  patterns.every(row => isTask(row) && generateTask(row.document).choices && row.document.exercise.task.variants.length))

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
async function check(width) {
  const context = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 844 }, deviceScaleFactor: 2 })
  await context.addInitScript(() => {
    window.sounds = 0
    const start = AudioScheduledSourceNode.prototype.start
    AudioScheduledSourceNode.prototype.start = function (...args) {
      window.sounds++
      return start.apply(this, args)
    }
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  const button = name => page.getByRole('button', { name, exact: true })
  const title = () => page.locator('.title h1').textContent()
  const go = query => page.goto(new URL(query, base).href)
  const param = name => new URL(page.url()).searchParams.get(name)
  let step = 'start'
  const picture = async name => {
    if (!shots) return
    const viewport = page.viewportSize()
    await page.setViewportSize({ width, height: Math.max(viewport.height, await page.evaluate(() => document.documentElement.scrollHeight)) })
    await page.waitForTimeout(300)
    await page.waitForFunction(() => !document.querySelector('.score-loading-spinner'))
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${shots}/${name}-${width}.png`, animations: 'disabled' })
    await page.setViewportSize(viewport)
  }
  // Nothing scrolls sideways, and everything a finger needs is big enough.
  const fits = async name => {
    const small = await page.evaluate(() => {
      const scope = document.querySelector('dialog[open]') ?? document
      return [...scope.querySelectorAll('button, summary, select, a, input')].filter(node =>
        node.checkVisibility() && !node.closest('.score-stage, .crftiles')).map(node => {
        const { width, height } = node.getBoundingClientRect()
        // The tempo number sits between two full-size buttons and is a typing target.
        return { text: node.getAttribute('aria-label') ?? node.textContent, width, height, typing: node.type === 'number' }
      }).filter(({ width, height, typing }) => height < 43.9 || (!typing && width < 43.9))
    })
    assert.deepEqual(small, [], name)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, name)
  }
  try {
    step = 'home'
    await go('/')
    await page.locator('.panel .note').first().waitFor()
    assert.equal(await title(), triads.name)
    await fits(step)
    await picture('home')

    step = 'try me'
    const seen = [triads.id]
    for (let i = 0; i < 3; i++) {
      const before = await page.locator('.explorer').getAttribute('data-pattern')
      const pressed = Date.now()
      await button('Try me').click()
      await page.locator('.reel').waitFor()
      if (i === 0) await button('Try me').click()
      await page.waitForFunction(id => document.querySelector('.explorer').dataset.pattern !== id, before)
      assert.ok(Date.now() - pressed < 2500, 'spin took ' + (Date.now() - pressed))
      assert.equal(await page.locator('.reel').count(), 0)
      seen.push(await page.locator('.explorer').getAttribute('data-pattern'))
      assert.equal(await title(), rows.get(seen.at(-1)).name)
      assert.match(await page.locator('.stage .sr-only').textContent(), /^You landed on /)
    }
    assert.equal(await page.evaluate(() => window.sounds), 0, 'Try me must not start playback')
    assert.equal(await button('Try me').evaluate(node => node === document.activeElement), true)
    for (const id of seen.slice(0, -1).reverse()) {
      await page.goBack()
      await page.locator(`.explorer[data-pattern="${id}"]`).waitFor()
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await button('Try me').press('Enter')
    assert.equal(await page.locator('.reel').count(), 0)
    assert.notEqual(await page.locator('.explorer').getAttribute('data-pattern'), triads.id)

    step = 'key'
    await go('?pattern=triads&tempo=95&scale=dorian')
    const label = page.locator('.key-stepper p')
    const settings = { ...preset(triads), scale: 'dorian' }
    const keys = keysFor(settings)
    for (const [name, order] of [['up', [...keys.slice(1), keys[0]]], ['down', keys.toReversed()]]) {
      for (const key of order) {
        await page.getByRole('button', { name: new RegExp('^Key ' + name) }).press('Enter')
        const expected = keyName({ ...settings, key })
        assert.equal(await label.textContent(), 'Key' + expected.name + (expected.other ? ', also called ' + expected.other : ''))
        assert.equal(param('key'), key)
      }
    }
    assert.deepEqual([param('tempo'), param('scale')], ['95', 'dorian'])
    await page.getByRole('button', { name: /^Key up/ }).click()
    await page.reload()
    assert.equal(await label.textContent(), 'KeyD♭ dorian, also called C♯')
    await fits(step)

    step = 'related'
    const [first, second] = patternsOf(moving)
    await openPattern(page, first.slug)
    const place = page.locator('.related-stepper p')
    assert.equal(await place.textContent(), 'Related1 of ' + moving.patterns.length)
    const previous = page.locator('.neighbour-previous')
    const next = page.locator('.neighbour-next')
    assert.equal(await previous.getAttribute('aria-disabled'), 'true')
    assert.equal(await next.textContent(), second.name)
    await previous.focus()
    await page.keyboard.press('Enter')
    assert.equal(await title(), first.name)
    await page.getByRole('button', { name: /^Key up/ }).click()
    const chosen = param('key')
    await next.click()
    assert.equal(await title(), second.name)
    assert.equal(keysFor(preset(second)).indexOf(param('key')), keysFor(preset(first)).indexOf(chosen))
    assert.equal(await place.textContent(), 'Related2 of ' + moving.patterns.length)
    assert.equal(await previous.textContent(), first.name)
    assert.ok((await page.locator('.story-difference').textContent()).includes(moving.differences[second.id]))
    await page.goBack()
    await page.locator(`.explorer[data-pattern="${first.id}"]`).waitFor()
    assert.equal(param('key'), chosen)
    for (const row of [single && patternsOf(single)[0], untold].filter(Boolean)) {
      await openPattern(page, row.slug)
      assert.equal(await page.locator('.related-stepper').count(), 0, row.id)
    }
    if (untold) {
      assert.equal(await page.locator('.story').count(), 0)
      assert.equal(await page.getByRole('heading', { name: 'How to practise' }).count(), 1)
    }
    for (const row of [fixed, rudiment]) {
      await openPattern(page, row.slug)
      assert.equal(await page.locator('.key-stepper').count(), 0, row.id)
      await fits(row.id)
    }
    await picture('rudiment')

    step = 'story'
    await openPattern(page, patternsOf(heard)[0].slug)
    const story = page.locator('.story')
    for (const field of ['what', 'why', 'who', 'where'])
      assert.ok((await story.textContent()).includes(heard[field]), field)
    for (const name of ['What is it?', 'Why use it?', 'Where is it used?', 'Hear it in'])
      assert.equal(await story.getByRole('heading', { name }).count(), 1, name)
    assert.equal(await story.getByRole('link').count(), 0)
    await story.locator('summary').click()
    assert.equal(await story.getByRole('link').first().getAttribute('href'), heard.sources[0].url)
    await fits(step)
    const plain = find((patterns, item) => !item.who && !item.when && !item.hear && !isTask(patterns[0]))
    if (plain) {
      await openPattern(page, patternsOf(plain)[0].slug)
      assert.equal(await story.getByRole('heading').count(), 3)
    }
    await openPattern(page, 'alberti')
    await picture('alberti')

    step = 'score and tiles'
    await go('?pattern=triads')
    await page.locator('.panel .note').first().waitFor()
    const panels = page.locator('.panel')
    const wide = () => panels.first().evaluate(node => node.offsetWidth / node.closest('.wrap').offsetWidth)
    assert.equal(await panels.count(), 2)
    if (width > 1000) assert.ok(await wide() < 0.51)
    await button('Score').press('Space')
    assert.deepEqual([await page.locator('.panel-score').count(), await wide()], [0, 1])
    await button('Tiles').press('Space')
    assert.equal(await panels.count(), 0)
    await page.reload()
    await button('Score').waitFor()
    assert.equal(await panels.count(), 0)
    await button('Play exercise').press('Enter')
    await page.locator('.groups .current').waitFor()
    await page.locator('.shape-now').first().waitFor({ state: 'attached' })
    assert.ok(await page.evaluate(() => window.sounds) > 0)
    await button('Stop').click()
    await button('Score').click()
    assert.deepEqual([await page.locator('.panel-score').count(), await wide()], [1, 1])
    await openPattern(page, rudiment.slug)
    assert.equal(await button('Guide').getAttribute('aria-pressed'), 'false')
    await button('Guide').click()
    await page.locator('.sticking-guide').waitFor()

    if (width <= 390) {
      step = 'notation follows playback'
      await go('?pattern=P23-016&tempo=180')
      await button('Loop').click()
      await page.locator('.panel-score[aria-busy="false"] .reader-note').first().waitFor({ state: 'attached' })
      const stats = await sampleNotation(page, { loop: true })
      assert.ok(stats.samples >= 10 && stats.wrapped, JSON.stringify(stats))
      assert.equal(stats.hidden, 0)
      assert.equal(stats.pageMoved, false)
      await fits(step)
    }

    step = 'listening'
    const tasks = patternsOf(listening)
    const { answer, choices } = generateTask(tasks[0].document)
    const noStory = async () => {
      assert.equal(await page.locator('.story, .shape').count(), 0)
      const text = await page.locator('.explorer').innerHTML()
      for (const field of ['what', 'why', 'who', 'when', 'where'])
        if (listening[field]) assert.ok(!text.includes(listening[field]), field)
      for (const difference of Object.values(listening.differences)) assert.ok(!text.includes(difference))
    }
    await openPattern(page, tasks[0].slug)
    await noStory()
    assert.equal(await page.getByRole('radio').count(), choices.length)
    assert.equal(await button('Reveal').isDisabled(), true)
    for (const box of await page.locator('.answer').evaluateAll(nodes => nodes.map(node => node.offsetHeight))) assert.ok(box >= 60)
    await fits(step)
    await picture('listening-before')
    await page.getByRole('radio').first().focus()
    await page.keyboard.press('Space')
    await page.keyboard.press('ArrowDown')
    assert.equal(await page.getByRole('radio', { name: choices[1], exact: true }).isChecked(), true)
    await page.locator('.answer').filter({ hasText: new RegExp('^' + answer.choice + '$') }).click()
    await noStory()
    const reveal = async () => {
      await button('Reveal').click()
      while (await button('Reveal more').count()) {
        await noStory()
        await button('Reveal more').click()
      }
      await page.locator('.story').waitFor()
    }
    await reveal()
    assert.equal(await page.locator('.task-result strong').textContent(), 'Correct.')
    const faster = button('Faster')
    await faster.press('Enter')
    assert.ok(await faster.evaluate(node => node === document.activeElement))
    assert.equal(await page.locator('.task-result').count(), 0)
    assert.equal(await button('Reveal').isDisabled(), true)
    await noStory()
    await page.getByRole('radio').first().check()
    await reveal()
    await fits(step + ' revealed')
    await picture('listening-after')
    await button('Another').click()
    await noStory()
    await page.getByRole('radio').first().check()
    await reveal()
    await page.locator('.neighbour-next').click()
    assert.equal(await title(), tasks[1].name)
    await noStory()

    step = 'transposed heading'
    await go('?pattern=P12-004')
    assert.equal(await title(), 'Passing tones through C7')
    await button('Key up to D♭').click()
    assert.equal(await title(), 'Pattern P12-004')
    assert.equal(await page.title(), 'Pattern P12-004 · Pattern Explorer')
    await button('Key down to C').click()
    assert.equal(await title(), 'Passing tones through C7')

    step = 'index'
    await go('?pattern=triads')
    await button('Browse all').press('Enter')
    const dialog = page.getByRole('dialog', { name: 'All patterns' })
    const results = dialog.locator('.results button')
    assert.equal(await results.count(), catalogue.length)
    assert.doesNotMatch(await dialog.textContent(), /\b[Ww]ave \d|pilot|\bP\d\d-\d{3}\b/)
    await dialog.getByText('Find by chord').click()
    await fits(step)
    await dialog.getByText('Find by chord').click()
    if (shots) await page.screenshot({ path: `${shots}/index-${width}.png` })
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await button('Browse all').evaluate(node => node === document.activeElement), true)
    await searchLibrary(page, heard.hear[0].work)
    for (const row of patternsOf(heard)) assert.equal(await results.filter({ hasText: row.name }).count() > 0, true, row.id)
    if (shots) await page.screenshot({ path: `${shots}/index-search-${width}.png` })
    await searchLibrary(page, 'zzzz')
    await dialog.getByText('Nothing matches.').waitFor()
    await button('Clear filters').click()
    await dialog.getByRole('combobox', { name: 'Family' }).selectOption('P23')
    await results.filter({ hasText: rudiment.name }).first().click()
    await page.locator(`.explorer[data-pattern="${rudiment.id}"]`).waitFor()
    assert.equal(await dialog.count(), 0)
    await page.goBack()
    await page.locator(`.explorer[data-pattern="${triads.id}"]`).waitFor()

    step = 'links'
    await go('?pattern=alberti&key=D&scale=major&chord=minor&rhythm=rests&tempo=85&block=false&reverse=true')
    assert.match(await page.locator('.groups').textContent(), /Dm– A – F – A – D/)
    assert.equal(await page.getByRole('spinbutton').inputValue(), '85')
    await go('?pattern=P11-009')
    assert.equal(await page.locator('.explorer').getAttribute('data-slug'), 'dominant')
    await go('?pattern=not-a-pattern')
    await page.getByText('Pattern not found. Showing Diatonic triads.').waitFor()

    assert.deepEqual(errors, [])
    console.log(width + 'px passed')
  } catch (error) {
    throw new Error(width + 'px · ' + step + ' · ' + errors.join(', '), { cause: error })
  } finally {
    await context.close()
  }
}
try {
  await Promise.all(widths.map(check))
} finally {
  await browser.close()
}

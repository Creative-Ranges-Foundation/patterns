import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { build, preview } from 'vite'
import { generateTask } from '../src/index.js'
import { exportLibrary } from '../scripts/export-library.js'
import { sampleNotation } from './notation-browser.js'
import manifest from './package.json' with { type: 'json' }

execFileSync('npm', ['run', 'build:player'], { stdio: 'inherit' })
const tarball = resolve('out', 'creative-ranges-foundation-pattern-player-' + manifest.version + '.tgz')
const becreative = resolve(import.meta.dirname, '..', process.env.BECREATIVE_DIR ?? '../becreative')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const library = exportLibrary(revision)
const byId = id => library.patterns.find(pattern => pattern.id === id)
const patterns = {
  pitched: byId('P02-005'), rhythm: byId('P22-014'), listening: byId('P24-002'), transposed: byId('P01-001'),
  written: byId('P24-052'), reversible: byId('P24-004'), untiled: byId('P06-018'),
  guide: byId('P13-010'), sticking: byId('P23-016'), diminished: byId('P01-003'),
  bursts: byId('P22-006'), sixteenths: byId('P22-005'), subdivision: byId('P24-049'),
}
const unused = byId('P19-037')
const root = mkdtempSync(resolve('out', 'player-check-'))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
const followOnly = process.argv.includes('--follow-only')
const followResults = []
try {
  writeFileSync(join(root, 'package.json'), '{"private":true,"type":"module"}\n')
  execFileSync('npm', ['install', '--offline', '--legacy-peer-deps', '--no-audit', '--no-fund', tarball],
    { cwd: root, stdio: 'inherit' })
  const installed = join(root, 'node_modules', manifest.name)
  const files = readdirSync(installed).sort()
  assert.deepEqual(files, ['index.d.ts', 'index.js', 'package.json', 'style.css'])
  for (const file of files) {
    const contents = readFileSync(join(installed, file), 'utf8')
    assert.doesNotMatch(contents, /\b(?:eval|Function|[Aa]jv|awaiting-teacher)\b/, file)
    assert.ok(!contents.includes(unused.title) && !contents.includes(unused.story.what), file)
  }
  assert.equal(JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).dependencies, undefined)
  console.log('Packed files contain no catalogue, unapproved story, Ajv or dynamic code')

  const policyPath = join(root, 'policy.ts')
  writeFileSync(policyPath, execFileSync('git', ['-C', becreative, 'show', 'origin/master:src/lib/security-headers.ts']))
  const policyRevision = execFileSync('git', ['-C', becreative, 'rev-parse', 'origin/master'], { encoding: 'utf8' }).trim()
  const { securityHeadersFor } = await import(pathToFileURL(policyPath))
  const headers = securityHeadersFor(new Request('https://be.creativeranges.org/message/share/fixture'),
    '/message/share/fixture', { production: true })
  headers['Content-Security-Policy'] = headers['Content-Security-Policy-Report-Only']
  delete headers['Content-Security-Policy-Report-Only']
  headers['Cache-Control'] = 'no-store'

  cpSync('player/browser-fixture.tsx', join(root, 'main.tsx'))
  writeFileSync(join(root, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>Player fixture</title>
    <style>
      body { font: 16px system-ui; margin: 12px }
      body.dark { color-scheme: dark; color: white; background: #161616 }
      .player-fixture { max-width: 760px; margin: auto }
    </style>
    </head><body><main class="player-fixture"></main><script id="pattern-data" type="application/json"></script>
    <script type="module" src="/main.tsx"></script></body></html>`)
  mkdirSync(join(root, 'public'))
  for (const [version, dir] of [['0.4.1', join(becreative, 'node_modules/pepperscore')], ['0.7.0', resolve('node_modules/pepperscore')]]) {
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    assert.equal(pkg.version, version)
    const verovio = join(root, 'public/verovio')
    rmSync(verovio, { recursive: true, force: true })
    cpSync(join(dir, 'dist/verovio'), verovio, { recursive: true })
    const config = {
      configFile: false,
      logLevel: 'warn',
      root,
      resolve: {
        alias: { 'fixture-score': join(dir, 'dist/index.js'), 'fixture-score.css': join(dir, 'dist/style.css') },
        dedupe: ['react', 'react-dom'],
      },
    }
    writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', target: 'ES2022',
        strict: true, skipLibCheck: true, types: ['vite/client'], resolveJsonModule: true, noEmit: true, esModuleInterop: true,
        paths: {
          'fixture-score': [join(dir, 'dist/index.d.ts')],
          react: [resolve(becreative, 'node_modules/@types/react')],
          'react/*': [resolve(becreative, 'node_modules/@types/react/*')],
          'react-dom/*': [resolve(becreative, 'node_modules/@types/react-dom/*')],
        },
      },
      files: ['main.tsx'],
    }))
    execFileSync(process.execPath, [join(becreative, 'node_modules/typescript/bin/tsc'), '-p', join(root, 'tsconfig.json')],
      { stdio: 'inherit' })
    await build(config)
    const shell = readFileSync(join(root, 'dist/index.html'), 'utf8')
    for (const [name, pattern] of Object.entries(patterns)) {
      const data = JSON.stringify(pattern).replaceAll('<', '\\u003c')
      writeFileSync(join(root, 'dist', name + '.html'),
        shell.replace('type="application/json"></script>', () => 'type="application/json">' + data + '</script>'))
    }
    const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0, headers } })
    const base = server.resolvedUrls.local[0]
    try {
      for (const width of [320, 390]) {
        followResults.push(...await checkFollow(browser, base, width, version))
      }
      if (!followOnly) {
        for (const width of [320, 1280]) await check(browser, base, width, headers['Content-Security-Policy'])
      }
    } finally {
      await server.close()
    }
    if (!followOnly)
      console.log(`PepperScore ${version}, 320, 390 and 1280 px, full CSP from BeCreative ${policyRevision}: passed`)
  }
  for (const { version, width, pattern, loop, reverse, samples, hidden, wrapped, pageMoved } of followResults) {
    const label = [version, width, pattern, reverse ? 'reverse' : 'forward'].join(' ')
    assert.ok(samples >= 10, label + ' did not show enough active notes')
    assert.equal(hidden, 0, label + ' hid active notes')
    assert.equal(pageMoved, false, label + ' scrolled the page')
    if (loop) assert.equal(wrapped, true, label + ' did not wrap')
  }
} finally {
  await browser.close()
  rmSync(root, { recursive: true, force: true })
}

async function checkFollow(browser, base, width, version) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  const results = []
  try {
    for (const [name, reverse, loop] of [
      ['sticking', false, true], ['bursts', true, false], ['sixteenths', false, false],
    ]) {
      await page.goto(new URL(name + '.html?bpm=180', base).href)
      if (reverse) await page.getByRole('button', { name: 'Reverse passage', exact: true }).click()
      if (loop) await page.getByRole('button', { name: 'Loop', exact: true }).click()
      await page.locator('.panel-score[aria-busy="false"] .reader-note').first().waitFor({ state: 'attached' })
      const stats = await sampleNotation(page, { loop })
      if (name === 'sticking') {
        const [before, after] = await page.locator('.notation-scroll').evaluate(async pane => {
          pane.scrollLeft = pane.scrollWidth
          const left = pane.scrollLeft
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          return [left, pane.scrollLeft]
        })
        assert.ok(before > 0)
        assert.equal(after, before)
      }
      const pattern = patterns[name].id
      results.push({ version, width, pattern, loop, reverse, ...stats })
      console.log(`Follow ${version} ${width}px ${pattern}${reverse ? ' reverse' : ''}: ${stats.hidden}/${stats.samples} hidden`)
    }
  } finally {
    await page.close()
  }
  return results
}

async function check(browser, base, width, csp) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) errors.push(response.url()) })
  await page.addInitScript(() => {
    window.violations = []
    window.starts = 0
    window.stops = 0
    addEventListener('securitypolicyviolation', event => window.violations.push(event.violatedDirective + ' ' + event.blockedURI))
    const { start, stop } = AudioScheduledSourceNode.prototype
    AudioScheduledSourceNode.prototype.start = function (...args) {
      window.starts++
      return start.apply(this, args)
    }
    AudioScheduledSourceNode.prototype.stop = function (...args) {
      window.stops++
      return stop.apply(this, args)
    }
  })
  const go = async (name, query = '') => {
    const response = await page.goto(new URL(name + '.html' + query, base).href)
    assert.equal(await response.headerValue('content-security-policy'), csp)
    const source = await response.text()
    assert.ok(!source.includes(unused.title))
    for (const [other, pattern] of Object.entries(patterns)) {
      if (name !== other) assert.ok(!source.includes(pattern.title))
    }
    await page.locator('.pattern-embed').first().waitFor()
  }
  const button = name => page.getByRole('button', { name, exact: true })
  const tempo = () => page.getByRole('spinbutton', { name: 'Tempo' })
  const focused = locator => locator.evaluate(node => node === document.activeElement)
  const ready = () => page.locator('.panel-score svg .note').first().waitFor()
  const fits = async () => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll(
      '.pattern-player button, .pattern-player summary, .pattern-player input')]
      .filter(node => node.checkVisibility() && !node.closest('.crftiles, .notation-scroll, .answer'))
      .filter(node => node.getBoundingClientRect().height < 44)
      .map(node => node.textContent)), [])
    assert.deepEqual(await page.evaluate(() => window.violations), [])
  }
  try {
    const findings = [
      ['transposed title', async () => {
        await go('transposed')
        await ready()
        await button('Key up to D♭').click()
        const title = 'Major arpeggio · D♭'
        await page.locator(`[aria-label="Score: ${title}"]`).waitFor({ timeout: 3000 })
        await page.locator('.panel-score').getByText(title, { exact: true }).first().waitFor({ timeout: 3000 })
        await page.locator('.panel-tiles .header-title').filter({ hasText: title }).waitFor({ timeout: 3000 })
      }],
      ['listening tempo focus', async () => {
        await go('listening')
        const faster = button('Faster')
        await faster.press('Enter')
        assert.ok(await faster.evaluate(node => node === document.activeElement))
        await page.getByRole('radio').first().check()
        await button('Reveal').click()
        await page.locator('.task-result').waitFor()
        const slower = button('Slower')
        await slower.press('Enter')
        assert.ok(await slower.evaluate(node => node === document.activeElement))
        assert.equal(await page.locator('.task-result, .story').count(), 0)
        assert.equal(await button('Reveal').isDisabled(), true)

        const tempo = page.getByRole('spinbutton', { name: 'Tempo' })
        await tempo.fill('179')
        await tempo.press('Enter')
        await faster.press('Enter')
        assert.ok(await faster.evaluate(node => node === document.activeElement))
        assert.equal(await faster.getAttribute('aria-disabled'), 'true')

        await go('reversible')
        const reverse = button('Reverse')
        await reverse.press('Enter')
        assert.ok(await reverse.evaluate(node => node === document.activeElement))
        assert.equal(await reverse.getAttribute('aria-pressed'), 'true')
      }],
      ...['reversible', 'pitched'].map(name => [name + ' typed tempo focus', async () => {
        await go(name)
        const input = tempo()
        const checkTempo = async (value, keepFocus = true) => {
          assert.equal(await input.inputValue(), String(value))
          assert.equal(await focused(input), keepFocus)
        }
        const enter = async (value, expected) => {
          await input.fill(String(value))
          await input.press('Enter')
          await checkTempo(expected)
        }
        const initial = Number(await input.inputValue())
        await input.press('Enter')
        await checkTempo(initial)
        await enter(initial + 7, initial + 7)
        await enter(205, 180)
        await enter(0, 40)
        await enter('', 40)
        await input.fill('110')
        await input.press('Escape')
        await checkTempo(40)
        await input.fill('93')
        await button('Faster').focus()
        await checkTempo(93, false)
        await button('Faster').press('Enter')
        await checkTempo(98, false)
      }]),
      ['exclusive playback', async () => {
        await go('pitched', '?pair&fallback')
        const [first, second] = await page.locator('.pattern-embed').all()
        await first.getByRole('button', { name: 'Play exercise' }).click()
        await first.getByRole('button', { name: 'Stop', exact: true }).waitFor()
        await second.getByRole('button', { name: 'Play exercise' }).click()
        await second.getByRole('button', { name: 'Stop', exact: true }).waitFor()
        assert.equal(await first.getByRole('button', { name: 'Stop', exact: true }).count(), 0)
        assert.ok(await page.evaluate(() => window.stops > 0))
        await second.getByRole('button', { name: 'Stop', exact: true }).click()
      }],
    ]
    const failures = []
    for (const [name, regression] of findings) {
      try {
        await regression()
      } catch (error) {
        failures.push(name + ': ' + error.message)
      }
    }
    assert.deepEqual(failures, [])

    await go('pitched')
    await ready()
    await page.locator('.tile-slot').first().waitFor()
    assert.equal(await page.getByRole('spinbutton', { name: 'Tempo' }).inputValue(), '85')
    const description = await page.evaluate(() => window.description)
    assert.match(description, /Alberti bass in D, 85 beats a minute\. Notes: D, A, F, A/)
    assert.equal(await page.getByRole('group', { name: description, exact: true }).count(), 1)
    await fits()
    await button('Key up to E♭').click()
    await page.getByRole('group', { name: /Alberti bass in E♭/ }).waitFor()
    await ready()
    await button('Play exercise').press('Space')
    await page.locator('.panel-score svg .note.is-playing').first().waitFor()
    await page.locator('.pulse-now').first().waitFor()
    assert.ok(await page.evaluate(() => window.starts > 0))
    await button('Stop').click()
    assert.equal(await page.locator('.pulse-now').count(), 0)
    assert.ok(await page.evaluate(() => window.stops > 0))
    await fits()

    await go('rhythm')
    await ready()
    assert.equal(await page.getByRole('group', { name: 'Key', exact: true }).count(), 0)
    await button('Play exercise').click()
    await page.locator('.panel-score svg .note.is-playing').first().waitFor()
    await button('Stop').click()
    await fits()

    await go('listening')
    const { answer } = generateTask(patterns.listening.document)
    assert.match(await page.evaluate(() => window.description), /^Listening task, \d+ beats a minute\.$/)
    assert.equal(await page.getByText(answer.text, { exact: true }).count(), 0)
    assert.equal(await page.getByText('What is this?', { exact: true }).count(), 0)
    assert.equal(await page.locator('.task-notation').count(), 0)
    await button('Play').click()
    await page.getByRole('button', { name: 'Stop', exact: true }).waitFor()
    assert.ok(await page.evaluate(() => window.starts > 0))
    await button('Stop').click()
    await page.getByRole('radio').first().check()
    await button('Reveal').press('Space')
    await page.getByText(answer.text, { exact: true }).waitFor()
    await page.getByRole('group', { name: /^Answer notation.*Notes:/ }).waitFor()
    await page.locator('.task-notation svg .note').first().waitFor()
    assert.equal(await page.locator('.task-result').evaluate(node => node === document.activeElement), true)
    await page.getByText('What is this?', { exact: true }).click()
    await page.getByText(patterns.listening.story.what, { exact: true }).waitFor()
    await button('Retry').click()
    assert.equal(await page.getByText(answer.text, { exact: true }).count(), 0)
    assert.equal(await page.getByText('What is this?', { exact: true }).count(), 0)
    await fits()

    await go('subdivision')
    await page.getByRole('radio').first().check()
    await button('Reveal').click()
    await page.locator('.task-notation svg .reader-note').first().waitFor()
    await fits()

    await go('written')
    const learner = page.getByRole('group', { name: /^Learner notation, 4\/4 time.*eighth Clap.*eighth rest/ })
    await learner.waitFor()
    const scroll = learner.locator('[tabindex="0"]').first()
    await scroll.focus()
    assert.ok(await scroll.evaluate(node => node === document.activeElement && !node.closest('[role="img"]')))
    assert.match(await page.evaluate(() => window.description), /^Listening task, \d+ beats a minute\.$/)
    assert.equal(await page.getByText(generateTask(patterns.written.document).answer.text, { exact: true }).count(), 0)
    await fits()

    await go('diminished', '?key=Db')
    await page.getByRole('group', { name: /Diminished arpeggio.*D♭, F♭, A♭♭, D♭/ }).waitFor()
    assert.match(await page.locator('.groups').innerText(), /A♭♭/)
    await page.getByText("Tiles aren't available in this key", { exact: true }).waitFor()
    assert.doesNotMatch(await page.locator('.panel-tiles').innerText(), /Fb4|Unsupported tile spelling/)

    await go('untiled')
    assert.equal(await page.locator('.panel-tiles').count(), 0)
    assert.equal(await button('Tiles').count(), 0)
    assert.doesNotMatch(await page.locator('.pattern-embed').innerText(), /Choose Broken|Tile export/)

    await go('guide', '?dark')
    await page.locator('.playing-guide').waitFor()
    assert.equal(await button('Guide').count(), 1)
    assert.equal(await button('Tiles').count(), 0)
    assert.deepEqual(await page.locator('.pattern-embed').evaluate(node => {
      const { color, backgroundColor } = getComputedStyle(node)
      return [color, backgroundColor]
    }), ['rgb(37, 32, 52)', 'rgb(255, 255, 255)'])
    const tied = await page.evaluate(() => window.description)
    assert.equal(tied.split('Notes: ')[1], 'E, G, C, C, F, A, C, G, B, D, E, G, C.')
    await fits()

    await go('sticking')
    await page.locator('.sticking-guide').waitFor()
    assert.equal(await button('Guide').count(), 1)
    const staffSize = await (await page.waitForFunction(() => {
      const viewport = document.querySelector('.panel-score[aria-busy="false"] .notation-scroll')
      const staff = viewport?.querySelector('g.staff')
      if (!staff) return false
      const { width, height } = staff.getBoundingClientRect()
      return height > 0 && { width, height, scrollWidth: viewport.scrollWidth, clientWidth: viewport.clientWidth }
    })).jsonValue()
    assert.ok(staffSize.height >= 24, JSON.stringify(staffSize))
    console.log(`${width}px rhythm staff: ${staffSize.height.toFixed(1)}px high in a ${staffSize.clientWidth}px pane`)
    if (width === 320) {
      const scroll = page.getByRole('region', { name: 'Scrollable notation', exact: true })
      await scroll.focus()
      assert.ok(staffSize.scrollWidth >= 520 && staffSize.scrollWidth > staffSize.clientWidth)
      await scroll.press('ArrowRight')
      await page.waitForFunction(() => document.querySelector('.notation-scroll')?.scrollLeft > 0)
    }
    await fits()

    await go('pitched', '?fallback')
    await page.getByRole('img', { name: /Alberti bass in D, 85 beats a minute/ }).waitFor()
    await page.locator('.shape rect').first().waitFor()
    await button('Play exercise').click()
    await page.locator('.shape-now').first().waitFor()
    await button('Stop').click()
    await fits()
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}

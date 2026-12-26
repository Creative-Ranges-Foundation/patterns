import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { wave12 } from '../catalogue/index.js'
import { generateTask } from '../src/index.js'
import { ticksPerQuarter } from '../src/timing.js'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const [first, last] = (process.env.EXPLORER_RANGE ?? '1-54').split('-').map(Number)
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    window.oscillators = []
    window.strokes = []
    for (const [kind, type] of [['oscillators', OscillatorNode], ['strokes', AudioBufferSourceNode]]) {
      const start = type.prototype.start
      type.prototype.start = function (when) {
        window[kind].push({ when, hz: this.frequency?.value })
        return start.call(this, when)
      }
    }
  })
  const play = page.getByRole('button', { name: 'Play', exact: true })
  const hz = midi => 440 * 2 ** ((midi - 69) / 12)
  let checked = 0
  for (const row of wave12.slice(first - 1, last)) {
    await page.goto(new URL('?pattern=' + row.slug, base).href)
    for (let i = 0; i <= row.document.exercise.task.variants.length; i++) {
      const { audio, timing } = generateTask(row.document, i)
      if (i) await page.evaluate(() => { window.oscillators = []; window.strokes = [] })
      await play.press('Enter')
      await page.getByRole('button', { name: 'Stop', exact: true }).waitFor()
      const { oscillators, strokes } = await page.evaluate(() => ({
        oscillators: window.oscillators, strokes: window.strokes,
      }))
      const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${row.id} attempt ${i + 1}: ${a} != ${b}`)
      const clicks = oscillators.filter(e => [950, 1400].includes(e.hz))
      const pitched = oscillators.filter(e => !clicks.includes(e))
      const line = audio.parts?.flatMap(part => part.events) ?? audio.events
      const expected = line.flatMap(event => event.pitches.map(pitch => [event.onset, hz(pitch.midi)]))
      const order = (a, b) => a[0] - b[0] || a[1] - b[1]
      const seconds = 60 / (audio.exercise.bpm * ticksPerQuarter(audio))
      const hits = line.filter(event => event.percussionCue || event.voice && !event.rest)
      const allOnsets = [...pitched, ...strokes].map(event => event.when)
      const start = Math.min(...allOnsets) - Math.min(...expected.map(([onset]) => onset), ...hits.map(e => e.onset)) * seconds
      assert.equal(pitched.length, expected.length, row.id)
      assert.equal(strokes.length, hits.length, row.id)
      expected.sort(order)
      pitched.map(e => [e.when, e.hz]).sort(order).forEach(([when, pitch], i) => {
        const [onset, ref] = expected[i]
        near(when - start, onset * seconds)
        near(pitch, ref)
      })
      const strokeOnsets = hits.map(e => e.onset).sort((a, b) => a - b)
      strokes.map(e => e.when).sort((a, b) => a - b).forEach((when, i) =>
        near(when - start, strokeOnsets[i] * seconds))
      const lastTick = Math.max(...line.map(e => e.onset + e.duration))
      const clickTimes = [
        ...(timing.countIn ? timing.beatTicks.map(beat => beat - timing.bar) : []),
        ...Array.from({ length: timing.bars }, (_, bar) => timing.beatTicks.map(beat => lastTick + timing.bar * bar + beat)).flat(),
      ]
      assert.equal(clicks.length, clickTimes.length, row.id)
      clicks.forEach(({ when }, i) => near(when - start, clickTimes[i] * seconds))
      if (i < row.document.exercise.task.variants.length)
        await page.getByRole('button', { name: 'Another' }).press('Enter')
      checked++
    }
  }
  console.log(`${checked} prompt schedules verified against pitch, percussion and response timing`)
} finally {
  await browser.close()
}

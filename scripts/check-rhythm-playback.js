import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const url = process.argv[2] ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 930 } })
  // Capture actual Web Audio attacks so a tied continuation cannot silently retrigger.
  await p.addInitScript(() => {
    window.attacks = []
    window.voices = []
    window.clicks = []
    const scheduled = new WeakMap()
    const start = OscillatorNode.prototype.start
    const stop = OscillatorNode.prototype.stop
    const click = AudioBufferSourceNode.prototype.start
    OscillatorNode.prototype.start = function (t) {
      window.attacks.push(t)
      const voice = { start: t, midi: Math.round(69 + 12 * Math.log2(this.frequency.value / 440)) }
      scheduled.set(this, voice)
      window.voices.push(voice)
      return start.call(this, t)
    }
    OscillatorNode.prototype.stop = function (t) {
      const voice = scheduled.get(this)
      if (voice && t !== undefined) voice.end = t
      return stop.call(this, t)
    }
    AudioBufferSourceNode.prototype.start = function (t) {
      window.clicks.push(t)
      return click.call(this, t)
    }
  })
  for (const [id, reverse, onsets] of [
    ['014', false, [0, 8, 12, 20, 24, 32, 36, 44]],
    ['014', true, [0, 4, 12, 16, 24, 28, 36, 40]],
    ['029', false, [0, 6, 18, 24, 30, 42]],
  ]) {
    await p.goto(url + '/?pattern=p22-' + id + '&tempo=60&reverse=' + reverse)
    await p.getByRole('button', { name: 'Play exercise', exact: true }).click()
    await p.waitForFunction(() => window.attacks.length > 0)
    const result = await p.evaluate(() =>
      window.attacks.map((a) => Math.round((a - window.attacks[0]) * 12)),
    )
    assert.deepEqual(result, onsets)
    console.log(id, reverse, result)
  }
  async function playFirstBar(pattern, reverse = false) {
    await p.goto(url + '/?pattern=' + pattern + '&tempo=60&reverse=' + reverse)
    await p.locator('.groups button').first().click()
    await p.waitForFunction(() => window.voices.length > 0)
    return p.evaluate(() => {
      const start = Math.min(...window.voices.map((voice) => voice.start))
      return {
        notes: window.voices.map((voice) => ({
          midi: voice.midi, time: voice.start - start, length: voice.end - voice.start,
        })),
        clicks: window.clicks.map((tick) => tick - start),
      }
    })
  }
  const keyboard = await playFirstBar('p15-006')
  assert.deepEqual(keyboard.notes.map((voice) => Math.round(voice.length * 12)), [12, 12, 24, 48, 48, 48])
  assert.deepEqual(keyboard.notes.map((voice) => Math.round(voice.time * 12)), [0, 12, 24, 0, 0, 0])

  const strum = await playFirstBar('p16-007')
  assert.deepEqual(strum.notes.filter((voice) => voice.time < 0.1).map((voice) => voice.midi),
    [48, 52, 55, 60, 64], 'downstroke starts at the bass strings')
  assert.deepEqual(strum.notes.filter((voice) => voice.time >= 0.5 && voice.time < 0.6).map((voice) => voice.midi),
    [64, 60, 55, 52], 'upstroke starts at the treble strings')
  assert.ok(strum.notes[0].time < strum.notes[1].time)
  assert.deepEqual(strum.clicks.map((tick) => Math.round(tick * 12)), [12, 36])
  assert.equal(strum.notes.length, 26, 'muted attacks use noise only')

  const reverse = await playFirstBar('p16-007', true)
  assert.deepEqual(reverse.notes.filter((voice) => voice.time < 0.1).map((voice) => voice.midi),
    [53, 57, 60, 65], 'mirrored upstroke becomes a downstroke on the same four strings')
  assert.deepEqual(reverse.clicks.map((tick) => Math.round(tick * 12)), [6, 30])
  console.log('Wave 4 Web Audio durations, strum direction and muted clicks passed')
} finally {
  await browser.close()
}

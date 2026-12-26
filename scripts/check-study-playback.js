import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    const changes = new WeakMap()
    window.voices = []
    window.gains = []
    for (const method of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime']) {
      const original = AudioParam.prototype[method]
      AudioParam.prototype[method] = function (value, time) {
        if (!changes.has(this)) changes.set(this, [])
        changes.get(this).push([method, value, time])
        return original.call(this, value, time)
      }
    }
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      window.voices.push({ frequency: changes.get(this.frequency) ?? [], hz: this.frequency.value, when })
      return start.call(this, when)
    }
    const connect = GainNode.prototype.connect
    GainNode.prototype.connect = function (...args) {
      if (changes.has(this.gain)) window.gains.push(changes.get(this.gain))
      return connect.apply(this, args)
    }
  })
  async function play(pattern, settings = {}) {
    const url = new URL(base)
    url.search = new URLSearchParams({ pattern, tempo: 60, ...settings })
    await page.goto(url.href)
    await page.getByRole('button', { name: 'Play exercise' }).click()
    await page.waitForFunction(() => window.voices.length)
    return page.evaluate(() => ({ voices: window.voices, gains: window.gains }))
  }
  const hz = midi => 440 * 2 ** ((midi - 69) / 12)
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.0001, `${actual} != ${expected}`)
  const glide = await play('p20-005')
  assert.equal(glide.voices.length, 3)
  for (const [i, voice] of glide.voices.entries()) {
    const ramps = voice.frequency.filter(([method]) => method === 'exponentialRampToValueAtTime')
    assert.equal(ramps.length, 2)
    near(ramps[0][1], hz(72 + i))
    near(ramps[1][1], hz(60 + i))
    near(ramps[0][2] - voice.when, 1)
    near(ramps[1][2] - voice.when, 2)
  }
  const reversedSiren = await play('p20-014', { reverse: true })
  assert.equal(reversedSiren.voices.length, 2)
  const reversedRamps = reversedSiren.voices[0].frequency.filter(([method]) => method === 'exponentialRampToValueAtTime')
  near(reversedRamps[0][1], hz(60))
  near(reversedRamps[1][1], hz(64))
  for (const reverse of [false, true]) {
    const dynamic = await play('p20-042', { instrument: 'trumpet', reverse })
    assert.equal(dynamic.voices.length, 1)
    near(dynamic.voices[0].hz, hz(58))
    const levels = dynamic.gains[0].filter(([method]) => method === 'linearRampToValueAtTime')
    assert.deepEqual(levels.map(([, gain]) => gain), [0.09, 0.25, 0.09])
    near(levels[1][2] - dynamic.voices[0].when, 2)
    near(levels[2][2] - dynamic.voices[0].when, 4)
  }
  const slide = await play('p20-040', { instrument: 'trombone' })
  near(slide.voices[0].hz, hz(46))
  const scale = await play('p20-037', { instrument: 'trombone' })
  assert.equal(scale.voices.length, 2, 'Each slur shares one oscillator attack')
  const polyrhythm = await play('p19-037')
  const onsets = polyrhythm.voices.map(voice => voice.when - polyrhythm.voices[0].when).sort((a, b) => a - b)
  const combined = [0, 0, 0.5, 2 / 3, 1, 4 / 3, 1.5]
  combined.forEach((value, i) => near(onsets[i], value))
  console.log('Verified continuous octave slides, quiet–loud–quiet envelopes in both directions, concert pitch, brass slurs and piano 3:4 playback')
} finally {
  await browser.close()
}

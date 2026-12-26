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
    window.snare = []
    const scheduled = new WeakMap()
    const peaks = new WeakMap()
    const amps = new WeakMap()
    const pans = new WeakMap()
    const connect = AudioNode.prototype.connect
    const ramp = AudioParam.prototype.linearRampToValueAtTime
    AudioParam.prototype.linearRampToValueAtTime = function (value, time) {
      peaks.set(this, value)
      return ramp.call(this, value, time)
    }
    AudioNode.prototype.connect = function (dest, ...args) {
      if (this instanceof AudioBufferSourceNode && dest instanceof GainNode) amps.set(this, dest.gain)
      if (this instanceof GainNode && dest instanceof StereoPannerNode) pans.set(this.gain, dest.pan)
      return connect.call(this, dest, ...args)
    }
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
      const gain = amps.get(this)
      if (pans.has(gain)) window.snare.push({ when: t, now: this.context.currentTime,
        gain: peaks.get(gain), pan: pans.get(gain).value, channels: this.buffer.numberOfChannels })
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

  async function playFigure(id, { reverse = false, tempo = 60, loop = false } = {}) {
    await p.goto(url + '/?pattern=p23-' + id + '&tempo=' + tempo + '&reverse=' + reverse)
    if (loop) await p.getByRole('button', { name: 'Loop', exact: true }).click()
    await p.locator('.groups button').first().click()
    await p.waitForFunction(count => window.snare.length >= count, loop ? 6 : 1)
    const { snare, attacks } = await p.evaluate(() => ({ snare: window.snare, attacks: window.attacks }))
    assert.deepEqual(attacks, [], 'Snare uses no oscillators')
    assert.ok(snare.every(stroke => stroke.when > stroke.now && stroke.channels === 1), id + JSON.stringify(snare))
    const ms = (time) => Math.round((time - snare[0].when) * 1000)
    return snare.map(stroke => [ms(stroke.when), stroke.gain, Math.sign(stroke.pan)])
  }
  assert.deepEqual(await playFigure('021'), [
    [0, 0.11, -1], [30, 0.62, 1], [530, 0.34, -1], [1030, 0.34, 1],
  ])
  assert.deepEqual(await playFigure('031', { loop: true }), [
    [0, 0.11, -1], [30, 0.11, -1], [60, 0.34, 1],
    [1000, 0.11, -1], [1030, 0.11, -1], [1060, 0.34, 1],
  ])
  const fast = await playFigure('040', { reverse: true, tempo: 180 })
  assert.deepEqual(fast.slice(0, 6), [
    [0, 0.62, 1], [167, 0.34, -1], [222, 0.34, 1],
    [241, 0.11, 1], [259, 0.11, 1], [278, 0.34, -1],
  ])
  const buzz = await playFigure('004')
  assert.deepEqual(buzz.slice(0, 4).map(stroke => stroke[0]), [0, 19, 38, 57])
  assert.ok(buzz.slice(1, 4).every((stroke, i) => stroke[1] < buzz[i][1]))
  console.log('Wave 5 Web Audio grace timing, loop, fast clamp, accents, buzz decay and mono source passed')
} finally {
  await browser.close()
}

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
    window.hits = []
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
      const voice = { start: t, type: this.type, midi: Math.round(69 + 12 * Math.log2(this.frequency.value / 440)) }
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
      window.hits.push({ when: t, gain: peaks.get(gain), length: this.buffer.length })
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
          midi: voice.midi, time: voice.start - start, length: voice.end - voice.start, type: voice.type,
        })),
        clicks: window.clicks.map((tick) => tick - start),
      }
    })
  }
  const keyboard = await playFirstBar('p15-006')
  assert.deepEqual(keyboard.notes.map((voice) => Math.round(voice.length * 12)), [12, 12, 24, 48, 48, 48])
  assert.deepEqual(keyboard.notes.map((voice) => Math.round(voice.time * 12)), [0, 12, 24, 0, 0, 0])

  for (const reverse of [false, true]) {
    for (const measure of [undefined, 0, 1]) {
      await p.goto(url + '/?pattern=p13-010&tempo=60&reverse=' + reverse)
      if (measure === undefined) await p.getByRole('button', { name: 'Play exercise', exact: true }).click()
      else await p.locator('.groups button').nth(measure).click()
      await p.waitForFunction(() => window.voices.some(voice => voice.midi === 48 && voice.end))
      const bass = await p.evaluate(() => window.voices.filter(voice => voice.midi === 48))
      assert.equal(bass.length, 1, 'one bass attack in a tied pedal')
      assert.equal(Math.round(bass[0].end - bass[0].start), measure === undefined ? 16 : 4,
        'the bass occupies the full selection')
    }
  }
  console.log('Wave 8 tied pedal and isolated bar Web Audio durations passed')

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

  const slapped = await playFirstBar('p14-048')
  assert.deepEqual(slapped.notes.map(note => note.midi), [36, 48, 36, 48])
  assert.deepEqual(slapped.notes.map(note => note.type), ['triangle', 'sawtooth', 'triangle', 'sawtooth'])
  assert.deepEqual(slapped.clicks.map(Math.round), [0, 2])
  const dead = await playFirstBar('p14-034')
  assert.equal(dead.notes.length, 6)
  assert.deepEqual(dead.clicks.map(time => Math.round(time * 12)), [3, 15, 30, 42])
  const palm = await playFirstBar('p16-016')
  assert.ok(palm.notes.every(note => Math.abs(note.length - 0.175) < 0.001))
  const hand = await playFirstBar('p17-027')
  assert.deepEqual(hand.notes.map(note => note.midi), [48, 60, 43, 64])
  assert.deepEqual(hand.clicks.map(Math.round), [1, 3])
  const harmonic = await playFirstBar('p17-032')
  assert.deepEqual(harmonic.notes.map(note => [note.midi, note.type]),
    [[67, 'sine'], [71, 'sine'], [67, 'triangle'], [71, 'triangle']])
  await p.goto(url + '/?pattern=p14-041&tempo=60')
  await p.getByRole('button', { name: 'Play exercise', exact: true }).click()
  await p.waitForFunction(() => window.voices[0]?.end)
  const pickup = await p.evaluate(() => window.voices[0])
  assert.equal(pickup.midi, 36)
  assert.ok(Math.abs(pickup.end - pickup.start - 2) < 0.001)
  console.log('Wave 9 Web Audio passed for technique attacks, muted hits, harmonics and the tied pickup')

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
  async function playVoices(pattern, reverse = false) {
    await p.goto(url + '/?pattern=' + pattern + '&tempo=60&reverse=' + reverse)
    await p.getByRole('button', { name: 'Play exercise', exact: true }).click()
    await p.waitForFunction(() => window.hits.length > 0)
    const { hits, attacks } = await p.evaluate(() => ({ hits: window.hits, attacks: window.attacks }))
    assert.deepEqual(attacks, [], 'Percussion uses synthesized audio buffers')
    const first = Math.min(...hits.map(h => h.when))
    return hits.map(h => ({ ...h, ms: Math.round((h.when - first) * 1000) }))
  }
  for (const reverse of [false, true]) {
    const hits = await playVoices('ratio-5-against-4', reverse)
    const split = [...new Set(hits.map(hit => hit.length))]
    assert.equal(split.length, 2)
    assert.deepEqual(split.map(length => hits.filter(hit => hit.length === length).map(hit => hit.ms)),
      [[0, 800, 1600, 2400, 3200, 4000, 4800, 5600, 6400, 7200], [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]])
  }
  const modulated = await playVoices('dotted-eighth-metric-modulation')
  assert.deepEqual(modulated.filter(hit => hit.gain < 0.1).map(hit => hit.ms), [0, 1000, 2000, 3000, 3750, 4500, 5250])
  assert.deepEqual(modulated.filter(hit => hit.gain > 0.6).map(hit => hit.ms), [0, 750, 1500, 2250, 3000, 3750, 4500, 5250])
  const reversedModulation = await playVoices('dotted-eighth-metric-modulation', true)
  assert.deepEqual(reversedModulation.filter(hit => hit.gain < 0.1).map(hit => hit.ms), [0, 750, 1500, 2250, 3000, 4000, 5000])
  const tie = await playVoices('barline-anticipation')
  assert.deepEqual(tie.filter(hit => hit.gain > 0.1).map(hit => hit.ms), [3500])
  console.log('Wave 6 Web Audio passed for 5:4 in both directions, metric modulation in both directions and barline anticipation')
} finally {
  await browser.close()
}

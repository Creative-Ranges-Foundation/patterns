import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://127.0.0.1:5318'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    const automation = new WeakMap()
    const started = new WeakMap()
    window.voices = []
    for (const name of ['setValueAtTime', 'linearRampToValueAtTime', 'setValueCurveAtTime']) {
      const original = AudioParam.prototype[name]
      AudioParam.prototype[name] = function (value, ...args) {
        if (!automation.has(this)) automation.set(this, [])
        automation.get(this).push([name, typeof value === 'number' ? value : Array.from(value), ...args])
        return original.call(this, value, ...args)
      }
    }
    const start = OscillatorNode.prototype.start
    const stop = OscillatorNode.prototype.stop
    OscillatorNode.prototype.start = function (time) {
      const report = { type: this.type, time, hz: this.frequency.value,
        frequency: automation.get(this.frequency) ?? [], detune: automation.get(this.detune) ?? [] }
      started.set(this, report)
      window.voices.push(report)
      return start.call(this, time)
    }
    OscillatorNode.prototype.stop = function (time) {
      if (time !== undefined) started.get(this).length = time - started.get(this).time
      return stop.call(this, time)
    }
  })
  async function play(pattern, settings = {}) {
    const url = new URL(base)
    url.search = new URLSearchParams({ pattern, tempo: 60, ...settings })
    await page.goto(url.href)
    await page.getByRole('button', { name: 'Play exercise' }).click()
    await page.waitForFunction(() => window.voices.length)
    return page.evaluate(() => window.voices)
  }
  const bend = (await play('p18-049')).find(voice => voice.detune.length)
  const bendReverse = (await play('p18-049', { reverse: true })).find(voice => voice.detune.length)
  const preBend = (await play('p18-050')).find(voice => voice.detune.length)
  const release = (await play('p18-051', { reverse: true })).find(voice => voice.detune.length)
  function magnitudes(voice) { return voice.detune.map(([, cents]) => cents) }
  assert.deepEqual(magnitudes(bend), [0, 200, 200, 0])
  assert.deepEqual(magnitudes(bendReverse), [0, 200, 200, 0])
  assert.deepEqual(magnitudes(preBend), [100, 0])
  assert.deepEqual(magnitudes(release), [200, 0])
  assert.ok(bend.detune.every(([, , time], index) => !index || time > bend.detune[index - 1][2]))
  for (const [pattern, pulses] of [['p18-052', [2, 3, 4]], ['p21-030', [2, 3, 4]]]) {
    const vibrato = await play(pattern)
    for (const [i, voice] of vibrato.entries()) {
      const [[method, curve, , length]] = voice.detune
      assert.equal(method, 'setValueCurveAtTime')
      assert.equal(curve.filter((value, index) => value === 22 && index > 0).length, pulses[i])
      assert.equal(length, 0.96)
      console.log(pattern, { pulses: pulses[i], samples: curve.length, minCents: Math.min(...curve),
        maxCents: Math.max(...curve), seconds: length })
    }
  }
  const hammer = await play('p18-043')
  const pull = await play('p18-043', { reverse: true })
  assert.equal(hammer.length, 4)
  assert.equal(pull.length, 4)
  assert.ok(hammer.every(voice => voice.frequency.length === 1 && voice.frequency[0][1] > voice.hz))
  assert.ok(pull.every(voice => voice.frequency.length === 1 && voice.frequency[0][1] < voice.hz))
  const slides = await play('p18-048')
  assert.equal(slides.length, 4)
  assert.ok(slides.every(voice => voice.frequency.some(([method]) => method === 'linearRampToValueAtTime')))
  const detache = await play('p21-007')
  const legato = await play('p21-008')
  const spiccato = await play('p21-010')
  const mixed = await play('p21-032', { instrument: 'cello' })
  assert.equal(detache.length, 8)
  assert.equal(legato.length, 2)
  assert.ok(legato.every(voice => voice.frequency.length === 3 && voice.length === 4))
  assert.ok(spiccato.every(voice => voice.type === 'triangle' && voice.length < 0.3))
  assert.equal(mixed.filter(voice => voice.type === 'triangle' && voice.length > 0.99).length, 6)
  assert.equal(mixed.filter(voice => voice.type === 'sine' && voice.length < 0.4).length, 6)
  console.log('Bend curves', JSON.stringify({ bend, bendReverse, preBend, release }))
  console.log('Verified shared attacks for hammer-ons, pull-offs, slides and legato bows, and separate short and pizzicato attacks')
} finally {
  await browser.close()
}

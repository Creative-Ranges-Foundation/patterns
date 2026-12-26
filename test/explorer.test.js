import test from 'node:test'
import assert from 'node:assert/strict'
import { build, choices, keysFor, normalize, patterns } from '../explorer/model.js'

test('all selectable pattern, key, texture and rhythm combinations resolve', () => {
  for (const pattern of Object.keys(patterns)) {
    for (const block of choices(normalize({ pattern })).stack ? [true, false] : [false]) {
      const settings = normalize({ pattern, block })
      const opts = choices(settings)
      const variants =
        opts.pulse || opts.tonic ? ['major'] : Object.keys(opts.chord ? opts.quality : opts.scale)
      for (const selected of variants) {
        for (const rhythm of Object.keys(opts.rhythm)) {
          const state = normalize({ ...settings, [opts.chord ? 'chord' : 'scale']: selected, rhythm })
          for (const key of keysFor(state)) {
            const config = { ...state, key }
            const result = build(config)
            const reversed = build({ ...config, reverse: true })
            assert.deepEqual(
              reversed.score.events.map((e) => e.pitches),
              result.score.events.map((e) => e.pitches).reverse(),
            )
            assert.deepEqual(
              reversed.score.occurrences.map((o) => o.chord),
              result.score.occurrences.map((o) => o.chord).reverse(),
            )
            assert.equal(result.score.root?.name ?? result.input.exercise.pitch.slice(0, -1), key)
            assert.ok(result.xml.includes('<score-partwise'))
            assert.ok(Boolean(result.sheet) !== Boolean(result.reason))
            assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(config))), config)
          }
        }
      }
    }
  }
})
test('invalid share settings cannot inject arbitrary rules or tempo', () => {
  const config = normalize({
    pattern: '__proto__',
    key: 'X',
    tempo: '1234',
    rhythm: 'toString',
    scale: 'minor-pentatonic',
  })
  assert.deepEqual(config, normalize({}))
})
test('changing texture or rhythm never leaves a stale tile sheet', () => {
  const block = build(normalize({ block: true }))
  assert.equal(block.sheet, undefined)
  assert.equal(block.score.events.length, 7)
  assert.match(block.reason, /single line/)
  const fast = build(normalize({ tempo: 170, rhythm: 'eighth' }))
  assert.match(fast.reason, /tempo/)
  assert.equal(build(normalize({ tempo: 120, rhythm: 'eighth' })).sheet.bpm, 240)
})

test('transposing repeated blues triplets preserves four beats and four groups', () => {
  const state = normalize({ pattern: 'p09-020', key: 'D', rhythm: 'eighth-triplet', tempo: 90 })
  const { score } = build(state)
  assert.deepEqual(score.exercise.meter, [4, 4])
  assert.equal(score.events.length, 12)
  assert.deepEqual(
    score.events.filter((e) => e.onset % 12 === 0).map((e) => [e.group, e.pitches[0].pitch]),
    [
      [1, 'F4'],
      [2, 'F4'],
      [3, 'F4'],
      [4, 'F4'],
    ],
  )
})

test('all Wave 4 keys load and mirror each part through Explorer settings', () => {
  let patternsChecked = 0
  for (const pattern of Object.keys(patterns).filter(slug => choices({ pattern: slug }).progression)) {
    const settings = normalize({ pattern })
    const keys = keysFor(settings)
    assert.equal(keys.length, 12)
    for (const key of keys) {
      const config = normalize({ ...settings, key })
      assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(config))), config)
      const { score } = build(config)
      const { score: reverse } = build({ ...config, reverse: true })
      const total = score.bar * score.occurrences.length
      assert.equal(score.root.name, key)
      assert.deepEqual(reverse.occurrences.map((o) => o.chord), score.occurrences.map((o) => o.chord).reverse())
      for (const [i, part] of score.parts.entries())
        assert.deepEqual(reverse.parts[i].events.map((e) => [e.onset, e.pitches]),
          [...part.events].reverse().map((e) => [total - e.onset - e.duration, e.pitches]), pattern + ' ' + key)
    }
    patternsChecked++
  }
  assert.equal(patternsChecked, 54)
})

test('Wave 5 links use the written tempo and restore reversed sticking', () => {
  const settings = normalize({ pattern: 'p23-007' })
  assert.equal(settings.tempo, 44)
  assert.ok(choices(settings).sticking)
  const state = normalize({ ...settings, reverse: true, tempo: 50 })
  assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(state))), state)
  const { score, reason } = build(state)
  assert.equal(score.exercise.bpm, 50)
  assert.equal(score.events[0].hand, 'L')
  assert.equal(score.events[0].accent, true)
  assert.match(reason, /unpitched percussion/)
})

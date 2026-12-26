import assert from 'node:assert/strict'
import test from 'node:test'
import { generate, musicXML, tiles } from '../src/index.js'
import { reversePercussion } from '../src/voices.js'
import { timeAtTick } from '../src/timing.js'

const notes = (count, step) => Array.from({ length: count }, () => step)
const q = { value: 'quarter' }
const tuplet = (count, inTimeOf, value) => ({ tuplet: { count, inTimeOf, value }, steps: notes(count, {}) })
const voice = (name, steps, hand) => ({ name, steps, ...(hand && { hand }) })
const input = (voices, exercise = {}) => ({
  version: 1, pattern: { id: 'P22-999', input: 'percussion', operation: 'voices', voices },
  exercise: { id: 'E999', title: 'Test voices', bpm: 60, meter: [4, 4], ...exercise },
})

for (const [right, left, value] of [[2, 3, 'quarter'], [3, 2, 'quarter'], [3, 4, 'quarter'],
  [4, 3, 'quarter'], [5, 4, 'quarter'], [11, 4, 'quarter']]) {
  test(right + ':' + left + ' has exact fractional onsets and realigns', () => {
    const score = generate(input([
      voice('right', [tuplet(right, left, value), q], 'R'), voice('left', notes(left + 1, q), 'L'),
    ], { meter: [left + 1, 4] }))
    const events = score.events.filter(e => e.voice === 'right')
    assert.ok(events.every(e => Number.isSafeInteger(e.onset) && Number.isSafeInteger(e.duration)))
    events.slice(0, right).forEach((event, i) => assert.equal(event.onset * right, i * left * score.resolution))
    assert.equal(events.at(-1).onset, left * score.resolution)
    assert.ok(score.events.some(e => e.voice === 'left' && e.onset === events.at(-1).onset))
    assert.deepEqual(reversePercussion(reversePercussion(score)), score)
  })
}

test('tempo and meter mirror with tied notes, rest, accent and drag in a tuplet', () => {
  const group = tuplet(5, 4, '16th')
  group.steps.splice(0, 5, { hand: 'R', accent: true, grace: 2, tie: true }, { hand: 'R' },
    { rest: true }, { hand: 'L', double: true }, { hand: 'L', buzz: true })
  const doc = input([voice('snare', [group, { ...q, hand: 'R', tie: true }, { ...q, hand: 'R' }]),
    voice('pulse', notes(3, q))], { meter: [2, 4], bars: [{}, { meter: [1, 4], tempoRatio: [4, 3] }] })
  const score = generate(doc)
  assert.equal(timeAtTick(score, score.resolution * 3), 2.75)
  assert.deepEqual(score.bars.map(b => b.bpm), [60, 80])
  const reversed = reversePercussion(score)
  assert.deepEqual(reversed.bars.map(b => b.bpm), [80, 60])
  assert.deepEqual(reversed.bars[1].tempoRatio, [3, 4])
  const drag = reversed.events.find(e => e.graces?.length === 2)
  assert.equal(drag.tie, 'start')
  assert.equal(drag.accent, true)
  assert.deepEqual(drag.graces.map(e => e.onset), [drag.onset, drag.onset])
  assert.equal(timeAtTick(reversed, score.resolution), 0.75)
  assert.equal(timeAtTick(reversed, score.resolution * 3), 2.75)
  assert.deepEqual(reversePercussion(reversed), score)
  const reverseDoc = { ...doc, exercise: { ...doc.exercise, reverse: true } }
  assert.deepEqual(generate(reverseDoc), { ...reversed, exercise: reverseDoc.exercise })
  const xml = musicXML(score)
  assert.match(xml, /<actual-notes>5<\/actual-notes><normal-notes>4<\/normal-notes>/)
  assert.match(xml, /<sound tempo="80"/)
  assert.match(xml, /<tie type="stop"/)
  assert.throws(() => tiles(score), /unpitched percussion/)
})

test('rejects incomplete bars, duplicate voices, malformed tuplets and invalid ties', () => {
  const full = voice('clap', notes(4, q))
  assert.throws(() => generate(input([voice('clap', [q])])), /whole bars/)
  assert.throws(() => generate(input([full, voice('pulse', [q])])), /same length/)
  assert.throws(() => generate(input([full, full])), /duplicate voice/i)
  assert.throws(() => generate(input([voice('clap', [{ ...tuplet(5, 4, '16th'), steps: [{}] }])])), /tuplet count/i)
  assert.throws(() => generate(input([voice('clap', [q, q, q, { ...q, tie: true }])])), /tie/i)
  assert.throws(() => generate(input([voice('clap', [{ ...q, rest: true, accent: true }, q, q, q])])), /rest/i)
  assert.throws(() => generate(input([full], { bars: [{ tempoRatio: [2, 1] }] })), /first bar/i)
  assert.throws(() => generate(input([full], { bars: [{ groups: [2, 3] }] })), /groups/)
})

test('three- and four-eighth loops first realign at twelve eighths', () => {
  const e = { value: 'eighth' }
  const silence = { ...e, rest: true }
  const doc = input([
    voice('clap', Array.from({ length: 4 }, () => [e, silence, silence]).flat()),
    voice('pulse', Array.from({ length: 3 }, () => [e, silence, silence, silence]).flat()),
  ], { meter: [6, 8] })
  const score = generate(doc)
  const eighth = score.resolution / 2
  const hits = name => score.events.filter(e => e.voice === name && !e.rest).map(e => e.onset / eighth)
  assert.deepEqual(hits('clap'), [0, 3, 6, 9])
  assert.deepEqual(hits('pulse'), [0, 4, 8])
  assert.deepEqual(hits('clap').filter(onset => hits('pulse').includes(onset)), [0])
  const finalBar = score.bars.at(-1)
  assert.equal((finalBar.onset + finalBar.duration) / eighth, 12)
})

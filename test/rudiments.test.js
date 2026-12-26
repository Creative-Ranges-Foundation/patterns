import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'
import { mirrorStrokes } from '../src/rudiments.js'

const q = (hand, marks = {}) => ({ value: 'quarter', hand, ...marks })
const make = (steps, exercise = {}) => ({
  version: 1,
  pattern: { id: 'test', input: 'sticking', operation: 'rudiment', alternate: true, steps },
  exercise: { id: 'test', title: 'Sticking', bpm: 60, meter: [2, 4], repeats: 2, ...exercise },
})

test('rudiments expand doubles and alternate mains and unmetered graces', () => {
  const input = make([q('R', { grace: 2 }), q('L', { double: true, accent: true })])
  const score = generate(input)
  assert.equal(score.resolution, 840)
  assert.equal(score.bar, 1680)
  assert.deepEqual(score.events.map(e => [e.group, e.onset, e.duration, e.hand, Boolean(e.accent)]), [
    [1, 0, 840, 'R', false], [1, 840, 420, 'L', true], [1, 1260, 420, 'L', false],
    [2, 1680, 840, 'L', false], [2, 2520, 420, 'R', true], [2, 2940, 420, 'R', false],
  ])
  assert.deepEqual(score.events[0].graces, Array.from({ length: 2 }, () =>
    ({ hand: 'L', voice: 'snare', onset: 0, duration: 0 })))
  assert.deepEqual(score.events[3].graces.map(e => e.hand), ['R', 'R'])
  assert.ok(score.events.every(e => e.voice === 'snare' && !e.pitches.length))
  input.pattern.alternate = false
  assert.deepEqual(generate(input).events.map(e => e.hand), ['R', 'L', 'L', 'R', 'L', 'L'])
  assert.throws(() => tiles(score), UnsupportedTilesError)
})

test('mirrors strokes and rests, moving each grace bundle with its main stroke', () => {
  const input = make([q('R', { grace: 1, accent: true }), { value: 'quarter', rest: true }])
  const score = generate(input)
  const total = 3360
  const reverse = generate({ ...input, exercise: { ...input.exercise, reverse: true } })
  assert.deepEqual(reverse.events.map(e => [e.onset, e.group, e.hand]), [
    [0, 2, undefined], [840, 2, 'L'], [1680, 1, undefined], [2520, 1, 'R'],
  ])
  assert.deepEqual(reverse.events.at(-1).graces, [{ hand: 'L', voice: 'snare', onset: 2520, duration: 0 }])
  assert.equal(reverse.events.at(-1).accent, true)
  assert.deepEqual(mirrorStrokes(reverse.events, total), score.events)
})

test('rejects malformed rudiment steps and passages that do not fill bars', () => {
  for (const steps of [
    [], [q('R')], [q('X'), q('L')], [q('R', { grace: 3 }), q('L')],
    [q('R', { rest: true }), q('L')], [q('R', { double: false }), q('L')],
    [{ value: 'quarter', rest: true, accent: true }, q('L')],
    [q('R', { buzz: true, double: true }), q('L')],
    [{ value: 'eighth-triplet', hand: 'R' }, { value: '16th-triplet', hand: 'L' }],
  ]) assert.throws(() => generate(make(steps, { repeats: 1 })))
  assert.throws(() => generate(make([q('R')], { repeats: 0 })))
  assert.doesNotThrow(() => generate(make([q('R')], { repeats: 2 })))
})

test('named rolls have their stated stroke count per figure in both directions', () => {
  for (const [id, count] of [
    ['002', 4], ['003', 7], ['007', 5], ['008', 6], ['009', 7],
    ['010', 9], ['011', 10], ['012', 11], ['013', 13], ['014', 15], ['015', 17],
  ]) {
    const input = JSON.parse(readFileSync(new URL('../examples/wave5/p23-' + id + '.json', import.meta.url)))
    for (const reverse of [false, true]) {
      const score = generate({ ...input, exercise: { ...input.exercise, reverse } })
      for (let group = 1; group <= input.exercise.repeats; group++)
        assert.equal(score.events.filter(e => e.group === group && e.hand).length, count, id)
    }
  }
})

test('writes percussion, sticking, graces, accents and explicit doubled values', () => {
  const score = generate(make([
    { value: '16th', hand: 'R', double: true, accent: true },
    { value: '16th', hand: 'L', grace: 2 },
    { value: 'eighth', rest: true },
    q('R', { buzz: true }),
  ]))
  const xml = musicXML(score)
  assert.match(xml, /<divisions>840<\/divisions>.*<sign>percussion<\/sign>/)
  assert.doesNotMatch(xml, /<key>|<pitch>/)
  assert.equal((xml.match(/<type>32nd<\/type>/g) ?? []).length, 4)
  assert.equal((xml.match(/<grace slash="no"\/>.*?<type size="cue">16th<\/type>.*?<beam number="2">(?:begin|end)<\/beam>/g) ?? []).length, 4)
  assert.equal((xml.match(/<accent placement="above"\/>/g) ?? []).length, 2)
  assert.equal((xml.match(/<tremolo type="unmeasured">0<\/tremolo>/g) ?? []).length, 2)
})

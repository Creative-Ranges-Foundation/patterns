import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'
import { guitarShape } from '../src/guitar.js'
import { parsePitch } from '../src/music.js'
import { transposeProgression } from '../src/parts.js'

const q = (...play) => ({ value: 'quarter', play })
const rest = { value: 'quarter', rest: true }
const part = (name, bars, clef = 'F') => ({ name, clef, bars })
const chord = (root, quality = 'major') => ({ root, quality })
const make = (parts, progression = [chord('C2'), chord('F2')], overrides = {}) => ({
  version: 1,
  pattern: { id: 'test', input: 'progression', operation: 'parts', instrument: 'bass', parts, ...overrides },
  exercise: { id: 'test', title: 'Parts', bpm: 80, meter: [4, 4], duration: 'quarter',
    texture: 'broken', tonic: 'C2', progression },
})
const notes = (events) => events.map((event) => event.pitches.map((pitch) => pitch.pitch))

test('chord spellings, literal degrees, octave offsets and next-root approaches', () => {
  const input = make([
    { ...part('bass', [[q('1', '2', '3'), q('4', '5', '6'), q('7'), q('n-', 'n+')]]),
      ending: [{ value: 'whole', play: ["1''", '1,'] }] },
  ], [chord('D2', 'minor-seventh'), chord('F#2')])
  assert.deepEqual(notes(generate(input).events), [
    ['D2', 'E2', 'F2'], ['G2', 'A2', 'B2'], ['C3'], ['E#2', 'G2'], ['F#4', 'F#1'],
  ])
  input.pattern.parts[0].bars[0][2] = q('7', 'b7')
  input.exercise.progression[0].quality = 'major-seventh'
  assert.deepEqual(notes(generate(input).events)[2], ['C#3', 'C3'])
})

test('mirroring keeps both hands aligned and swaps tie ends', () => {
  const input = make([
    part('left', [[{ value: 'whole', play: ['1'] }]]),
    part('right', [[{ ...q("1'"), tie: true }, q("1'"), rest, q("3'")]], 'G'),
  ], [chord('C3'), chord('F2')], { instrument: 'piano' })
  const forward = generate(input)
  assert.deepEqual(notes(forward.events).slice(0, 4), [['C3', 'C4'], [], [], ['E4']])
  input.exercise.reverse = true
  const reverse = generate(input)
  assert.deepEqual(reverse.occurrences.map((o) => [o.chord, o.onset]), [['F', 0], ['C', 48]])
  assert.deepEqual(reverse.parts[1].events.slice(-4).map(e => [e.onset, e.tie]), [
    [48, undefined], [60, undefined], [72, 'start'], [84, 'stop'],
  ])
  assert.equal(reverse.parts[0].events[1].onset, 48)
  assert.match(musicXML(reverse), /<staves>2<\/staves>.*<backup>/s)
  assert.throws(() => tiles(reverse), UnsupportedTilesError)
})

const keys = 'C Db D Eb E F F# G Ab A Bb B'.split(' ')
test('progression transposes together through all 12 keys and fits the bass range', () => {
  const input = make([part('bass', [[q('1'), q('3'), q('5,'), q('b7')]])],
    [chord('C3', 'dominant'), chord('F3', 'dominant')])
  for (const key of keys) {
    const score = generate(transposeProgression(input, key))
    assert.equal(score.root.name, key)
    const pitches = score.events.flatMap(e => e.pitches.map(p => p.midi))
    assert.ok(pitches.every(midi => midi >= 28 && midi <= 67))
    assert.equal(pitches[4] - pitches[0], 5)
    assert.equal(pitches[0] - pitches[2], 5)
  }
})

test('every guitar string and alternate bass has the spelled chord pitch at its fret', () => {
  const tuning = [0, 64, 59, 55, 50, 45, 40]
  for (const name of keys) {
    for (const quality of ['major', 'minor', 'dominant', 'minor-seventh']) {
      const root = parsePitch(name + '3')
      const shape = guitarShape(root, quality)
      const intervals = [0, quality.startsWith('minor') ? 3 : 4, 7,
        ...(['dominant', 'minor-seventh'].includes(quality) ? [10] : [])]
      const heard = new Set()
      for (const note of [...shape.strings, shape.alt]) {
        assert.equal(tuning[note.string] + note.fret, note.midi)
        assert.equal(parsePitch(note.pitch).midi, note.midi)
        const interval = (note.midi - root.midi + 120) % 12
        heard.add(interval)
        assert.ok(intervals.includes(interval), note.pitch)
        assert.equal(('CDEFGAB'.indexOf(note.step) - 'CDEFGAB'.indexOf(root.step) + 7) % 7,
          { 0: 0, 3: 2, 4: 2, 7: 4, 10: 6 }[interval])
      }
      assert.deepEqual([...heard].sort((a, b) => a - b), intervals)
    }
  }
  assert.deepEqual(guitarShape(parsePitch('F3'), 'major').strings.map(n => n.fret), [1, 3, 3, 2, 1, 1])
})

test('strums mirror with their notes, mute and accent, and fixed strokes stay attached', () => {
  const input = make([part('guitar', [[
    { value: 'quarter', strum: 'D', accent: true },
    { value: 'quarter', strum: 'U' },
    { value: 'quarter', strum: 'D', mute: true },
    { value: 'quarter', pick: [{ string: 'alt', finger: 'p' }, { string: 1, finger: 'a' }] },
  ]], 'G')], [chord('G2')], { instrument: 'guitar', strokes: 'pendulum' })
  const forward = generate(input)
  const events = forward.parts[0].events
  assert.deepEqual(events.map(e => e.pitches.length), [6, 4, 6, 2])
  assert.deepEqual(forward.events[2].pitches, [])
  input.exercise.reverse = true
  const reversed = generate(input).parts[0].events
  assert.deepEqual(reversed.map(e => e.stroke), [undefined, 'U', 'D', 'U'])
  assert.equal(reversed[1].mute, true)
  assert.equal(reversed[3].accent, true)
  assert.deepEqual(reversed[0].pitches, events[3].pitches)
  input.pattern.strokes = 'fixed'
  assert.deepEqual(generate(input).parts[0].events.map(e => e.stroke), [undefined, 'D', 'U', 'D'])
  assert.throws(() => tiles(forward), UnsupportedTilesError)
})

test('rejects malformed rules, invalid timing, unavailable approaches and unequal ties', () => {
  const parts = [part('bass', [[q('1'), q('3'), q('5'), q('1')]])]
  for (const mutate of [
    (d) => d.exercise.progression.pop() && d.pattern.parts[0].bars[0].push(q('1')),
    (d) => d.pattern.parts[0].bars.push([q('1')]),
    (d) => d.pattern.parts[0].ending = [q('1')],
    (d) => d.pattern.parts[0].bars[0][0].play = ['7'],
    (d) => d.pattern.parts[0].bars[0][0].play = ['8'],
    (d) => d.pattern.parts[0].bars[0][3].play = ['n-'],
    (d) => d.pattern.parts[0].bars[0][0].tie = true,
    (d) => d.pattern.parts[0].bars[0][0].rest = true,
    (d) => d.pattern.parts[0].bars[0][0].strum = 'D',
    (d) => d.pattern.parts.push(d.pattern.parts[0]),
    (d) => d.exercise.rhythm = {},
  ]) {
    const input = make(structuredClone(parts))
    mutate(input)
    assert.throws(() => generate(input))
  }
})

test('notation beams within beats, keeps the upper voice first and writes the key', () => {
  const load = (id) =>
    JSON.parse(readFileSync(new URL('../examples/wave4/' + id + '.json', import.meta.url)))
  const beams = (id) => musicXML(generate(load(id))).match(/<beam number="1">begin/g)?.length ?? 0
  assert.equal(beams('p16-003'), 16)
  assert.equal(beams('p16-009'), 16)
  assert.equal(beams('p17-002'), 8)
  assert.equal(beams('p16-005'), 0)
  assert.equal(beams('p14-001'), 0)
  const travis = musicXML(generate(load('p17-014')))
  assert.match(travis, /<voice>1<\/voice>.*<stem>up/)
  assert.match(travis, /<voice>2<\/voice>.*<stem>down/)
  assert.match(musicXML(generate(load('p16-026'))), /<fifths>1</)
  assert.match(musicXML(generate(load('p14-033'))), /<fifths>0</)
  assert.match(musicXML(generate(transposeProgression(load('p16-001'), 'Eb'))), /<fifths>-3</)
})

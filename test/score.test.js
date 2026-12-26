import assert from 'node:assert/strict'
import test from 'node:test'
import { generate, musicXML, tiles } from '../src/index.js'
import { parsePitch } from '../src/music.js'

const document = {
  version: 1,
  pattern: {
    id: 'study', input: 'tonic', operation: 'score', mode: 'minor',
    groups: [{ label: 'Opening', chord: { root: '1', quality: 'minor' } }],
    parts: [
      { name: 'upper', clef: 'G', steps: [
        { group: 1, value: 'quarter', tones: ['b3'], slur: 'start' },
        { group: 1, value: 'quarter', tones: ['#4'], slur: 'stop' },
        { group: 1, value: 'quarter', tones: ["1'"], tie: true },
        { group: 1, value: 'quarter', tones: ['8'] },
      ] },
      { name: 'lower', clef: 'F', steps: [{ group: 1, value: 'whole', tones: ['1,'] }] },
    ],
  },
  exercise: { id: 'E999', title: 'Study', bpm: 72, meter: [4, 4], tonic: 'C4' },
}

test('score degrees retain their letters across twelve keys and respell an overfull signature', () => {
  const tonics = ['C4', 'C#4', 'D4', 'Eb4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'Bb4', 'B4']
  const thirds = ['Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B', 'C', 'Db', 'D']
  const fourths = ['F#', 'F##', 'G#', 'A', 'A#', 'B', 'B#', 'C#', 'C##', 'D#', 'E', 'E#']
  for (const [i, tonic] of tonics.entries()) {
    const score = generate({ ...document, exercise: { ...document.exercise, tonic } })
    assert.deepEqual(score.parts[0].events.slice(0, 2).map(event => event.pitches[0].name),
      [thirds[i], fourths[i]])
    assert.equal(score.parts[1].events[0].pitches[0].midi, parsePitch(tonic).midi - 12)
  }
  const score = generate({ ...document, exercise: { ...document.exercise, tonic: 'Db4' } })
  assert.equal(score.root.name, 'C#')
  assert.equal(score.fifths, 4)
})

test('score mirrors all voices with ties and slurs intact', () => {
  const reverse = generate({ ...document, exercise: { ...document.exercise, reverse: true } })
  const pitches = reverse.parts[0].events.map(event => event.pitches[0].pitch)
  assert.deepEqual(pitches, ['C5', 'C5', 'F#4', 'Eb4'])
  assert.deepEqual(reverse.parts[0].events.map(event => [event.tie, event.slur]),
    [['start', undefined], ['stop', undefined], [undefined, 'start'], [undefined, 'stop']])
  assert.equal(reverse.parts[1].events[0].onset, 0)
  assert.match(musicXML(reverse), /<staves>2<\/staves>/)
})

test('score rejects malformed degrees, ties and uneven parts', () => {
  for (const change of [
    doc => { doc.pattern.parts[0].steps[0].tones = ['x4'] },
    doc => { doc.pattern.parts[0].steps[3].tones = ['7'] },
    doc => { doc.pattern.parts[1].steps[0].value = 'half' },
    doc => { doc.pattern.parts[0].steps[0].group = 2 },
  ]) {
    const input = structuredClone(document)
    change(input)
    assert.throws(() => generate(input))
  }
})

test('score keeps a pickup, supports tuplets and exports uniform monophony', () => {
  const input = structuredClone(document)
  input.pattern.parts = [{ name: 'line', clef: 'G', steps: [
    { group: 1, value: 'eighth', tones: ['1'] },
    { group: 1, tuplet: { count: 5, inTimeOf: 4, value: 'eighth' },
      steps: ['2', 'b3', '4', '5', '6'].map(tone => ({ tones: [tone] })) },
  ] }]
  input.exercise.meter = [2, 4]
  input.exercise.pickup = ['eighth']
  const score = generate(input)
  assert.deepEqual(score.measures.map(bar => bar.duration), [420, 1680])
  assert.match(musicXML(score), /<actual-notes>5<\/actual-notes>/)
  input.pattern.parts[0].steps = ['1', '2', 'b3', '4'].map(tone => ({ group: 1, value: 'eighth', tones: [tone] }))
  delete input.exercise.pickup
  assert.equal(tiles(generate(input)).items.filter(item => item.type === 'note').length, 4)
})

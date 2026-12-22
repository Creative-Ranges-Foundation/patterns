import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generate, tiles, musicXML } from '../src/index.js'

const read = (file) =>
  JSON.parse(readFileSync(new URL('../examples/' + file + '.json', import.meta.url)))
function make(name, exercise = {}, pattern = {}) {
  const doc = read(name)
  Object.assign(doc.exercise, exercise)
  Object.assign(doc.pattern, pattern)
  return generate(doc)
}
const pitches = (score) => score.events.flatMap((e) => e.pitches.map((p) => p.pitch))
const symbols = (score) => score.occurrences.map((c) => c.chord)

for (const name of ['arpeggio', 'triads'])
  test('reproduce ' + name, () => {
    const doc = read(name)
    const expected = doc.expected
    delete doc.expected
    const result = generate(doc)
    assert.deepEqual(
      result.occurrences.map(({ degree, chord }) => ({
        degree,
        chord,
        pitches: pitches({ events: result.events.filter((e) => e.group === degree) }),
      })),
      expected,
    )
    assert.deepEqual(tiles(result), read(name + '.tiles'))
    assert.equal(musicXML(result).match(/<measure /g).length, expected.length)
  })

test('E003 and E004 derive chord identities and preserve spelling', () => {
  const g = make('triads', { tonic: 'G4' })
  assert.deepEqual(symbols(g), ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim'])
  assert.deepEqual(pitches(g).slice(-3), ['F#5', 'A5', 'C6'])
  assert.match(musicXML(g), /<root-alter>1/)
  const cm = make('triads', { scale: 'natural-minor' })
  assert.deepEqual(symbols(cm), ['Cm', 'Ddim', 'Eb', 'Fm', 'Gm', 'Ab', 'Bb'])
  assert.equal(tiles(cm).accidentalStyle, 'flat')
  assert.match(musicXML(cm), /<fifths>-3/)
})

test('major and minor triads and sevenths in twelve keys', () => {
  for (const tonic of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')) {
    for (const scale of ['major', 'natural-minor', 'harmonic-minor', 'melodic-minor']) {
      for (const offsets of [
        [0, 2, 4],
        [0, 2, 4, 6],
      ]) {
        const root =
          scale !== 'major' && ['Db', 'Ab'].includes(tonic) ? (tonic === 'Db' ? 'C#' : 'G#') : tonic
        const result = make('triads', { tonic: root + '4', scale }, { offsets })
        assert.equal(result.occurrences.length, 7)
        assert.equal(result.events.length, 7 * offsets.length)
        assert.equal(result.occurrences[1].onset, offsets.length * 12)
        assert.equal(result.events.at(-1).onset, (result.events.length - 1) * 12)
      }
    }
  }
})

test('focus is distinct from occurrence, and reusable chord patterns follow quality', () => {
  assert.deepEqual(make('triads').focusChords, [])
  assert.deepEqual(make('triads', { focusChords: ['Dm'] }).focusChords, ['Dm'])
  const dm = make('alberti')
  assert.deepEqual(dm.focusChords, ['Dm'])
  assert.deepEqual(pitches(dm), ['D4', 'A4', 'F4', 'A4'])
  assert.deepEqual(pitches(make('alberti', { chord: 'D' })), ['D4', 'A4', 'F#4', 'A4'])
  assert.deepEqual(
    pitches(
      make(
        'arpeggio',
        { chord: 'Cdim7' },
        { quality: 'diminished-seventh', positions: [1, 2, 3, 4], octaveOffsets: [0, 0, 0, 0] },
      ),
    ),
    ['C4', 'Eb4', 'Gb4', 'Bbb4'],
  )
})

test('sequence never infers harmony and wraps pentatonic degrees', () => {
  const result = make('thirds', { scale: 'minor-pentatonic', tonic: 'A4' }, { offsets: [0, 1, 2] })
  assert.deepEqual(pitches(result).slice(-3), ['G5', 'A5', 'C6'])
  assert.deepEqual(result.occurrences, [])
  assert.deepEqual(make('thirds', {}, { offsets: [0, 2, 4] }).occurrences, [])
})

test('E009 preserves simultaneity and refuses a misleading tile sheet', () => {
  const score = make('block')
  assert.equal(score.events.length, 7)
  assert.equal(score.events[1].onset, 12)
  assert.equal(musicXML(score).match(/<chord\/>/g).length, 14)
  assert.throws(() => tiles(score), /single line/)
})

test('rhythm rests, adjusted pulse, XML escaping and tuplets', () => {
  const r = make('rhythm', { title: 'A & B < C' })
  assert.equal(tiles(r).bpm, 160)
  assert.equal(tiles(r).items.filter((i) => i.type === 'pause').length, 4)
  assert.match(musicXML(r), /A &amp; B &lt; C/)
  assert.equal(musicXML(r).match(/<rest\/>/g).length, 4)
  const triplets = make('triads', { duration: 'eighth-triplet' })
  assert.equal(triplets.events[2].onset, 8)
  assert.equal(musicXML(triplets).match(/tuplet type="start"/g).length, 7)
  assert.equal(tiles(triplets).bpm, 240)
})

test('tile fidelity checks', () => {
  assert.throws(() => tiles(make('arpeggio', { root: 'C3' })), /register/)
  assert.throws(() => tiles(make('arpeggio', {}, { octaveOffsets: [0, 0, 0, 2] })), /leap/)
  assert.throws(() => tiles(make('rhythm', { bpm: 200 })), /tempo/)
  assert.throws(() => tiles(make('triads', { tonic: 'F#4' })), /spelling/)
  assert.deepEqual(
    tiles(make('arpeggio', {}, { positions: [1, 1, 1, 1], octaveOffsets: [0, 1, 1, 0] }))
      .items.filter((i) => i.type === 'arrow')
      .map((i) => i.dir),
    ['up', 'down'],
  )
})

test('invalid combinations cannot produce an exercise', () => {
  for (const patch of [{ version: 2 }, { surprise: true }, { exercise: read('rhythm').exercise }])
    assert.throws(() => generate({ ...read('triads'), ...patch }))
  for (const patch of [
    { tonic: 'Q4' },
    { bpm: 0 },
    { meter: [4, 3] },
    { title: 'a\u0000b' },
    { scale: 'major-pentatonic' },
    { tonic: 'G8' },
  ])
    assert.throws(() => make('triads', patch))
  assert.throws(() => make('arpeggio', { chord: 'Cm' }), /Expected chord/)
  assert.throws(() => make('arpeggio', {}, { positions: [4, 1, 2, 3] }), /size/)
  assert.throws(() => make('arpeggio', {}, { octaveOffsets: [0] }), /offset/)
  assert.throws(() => make('rhythm', { duration: 'eighth-triplet' }), /triplet/)
})

test('rhythm overlays consume only hits and preserve group boundaries', () => {
  const result = make('with-rests')
  assert.deepEqual(pitches(result), ['C4', 'E4', 'G4', 'C5'])
  assert.equal(result.occurrences[0].duration, 48)
  assert.deepEqual(
    result.events.filter((e) => e.pitches.length).map((e) => e.onset),
    [0, 12, 24, 36],
  )
  const rhythm = read('rhythm').pattern
  assert.throws(() => make('triads', { rhythm }), /hit count/)
  rhythm.steps = ['hit', 'rest']
  const triads = make('triads', { rhythm, duration: 'eighth' })
  assert.equal(triads.occurrences[1].onset, 36)
  assert.equal(triads.events[6].harmony.symbol, 'Dm')
  rhythm.steps = ['rest']
  assert.throws(() => make('triads', { rhythm }))
})

test('reverse keeps source degrees, group harmony and simultaneous voicings', () => {
  const score = make('triads', { reverse: true })
  assert.deepEqual(score.occurrences[0], { degree: 7, chord: 'Bdim', onset: 0, duration: 36 })
  assert.deepEqual(pitches(score).slice(0, 3), ['F5', 'D5', 'B4'])
  assert.equal(score.events[0].harmony.symbol, 'Bdim')
  assert.equal(score.events[3].harmony.symbol, 'Am')
  assert.throws(() => tiles(score), /register/)
  const block = make('block', { reverse: true })
  assert.deepEqual(
    block.events[0].pitches.map((n) => n.pitch),
    ['B4', 'D5', 'F5'],
  )
  assert.throws(() => make('triads', { reverse: 'false' }))
})

test('non-tertian spellings and upper extensions transpose diatonically', () => {
  assert.deepEqual(pitches(make('wave1/p01-005', { root: 'F#4', chord: 'F#sus2' })), [
    'F#4',
    'G#4',
    'C#5',
    'F#5',
  ])
  assert.deepEqual(pitches(make('wave1/p01-021', { root: 'Bb4', chord: 'Bb6/9' })), [
    'Bb4',
    'D5',
    'F5',
    'G5',
    'C6',
  ])
  assert.deepEqual(pitches(make('wave1/p01-025', { root: 'Eb4', chord: 'Ebmaj9' })), [
    'Eb4',
    'G4',
    'Bb4',
    'D5',
    'F5',
  ])
  assert.match(musicXML(make('wave1/p01-018')), /<degree-value>5<\/degree-value><degree-alter>-1/)
})

test('inversions retain their chord roots and alternating cells reverse exactly', () => {
  const first = make('wave1/p06-004', { tonic: 'G4', texture: 'block' })
  assert.deepEqual(
    first.events[0].pitches.map((p) => p.pitch),
    ['B4', 'D5', 'G5'],
  )
  assert.deepEqual(symbols(first), ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim'])
  assert.deepEqual(pitches(make('wave1/p03-020')).slice(0, 12), [
    'C4',
    'E4',
    'D4',
    'F4',
    'D4',
    'E4',
    'E4',
    'G4',
    'F4',
    'A4',
    'F4',
    'G4',
  ])
  assert.throws(() => make('triads', {}, { voicing: 'first', offsets: [0, 2, 4, 6] }), /three tones/)
  assert.throws(() => make('thirds', {}, { alternateOffsets: [1] }), /equal length/)
})

test('blues spelling and pentatonic membership follow the selected scale', () => {
  assert.deepEqual(pitches(make('wave2/p09-001', { tonic: 'D4' })).slice(6, 9), ['G4', 'Ab4', 'A4'])
  assert.deepEqual(pitches(make('wave2/p09-002', { tonic: 'A4' })).slice(3, 6), ['B4', 'C5', 'C#5'])
  assert.throws(() => make('wave2/p08-001', { scale: 'major' }), /incompatible/)
  assert.throws(() => make('wave2/p09-002', { scale: 'minor-blues' }), /incompatible/)
})

test('tonic cells preserve the target register and compound interval spelling', () => {
  const enclosure = make('wave2/p10-010', { tonic: 'C4' })
  assert.deepEqual(pitches(enclosure), ['Db4', 'B3', 'C4'])
  assert.deepEqual(enclosure.occurrences, [])
  assert.deepEqual(pitches(make('wave2/p11-013', { tonic: 'Bb4' })), ['Bb4', 'Eb5', 'Ab5', 'Db6'])
  assert.throws(() => make('wave2/p10-010', {}, { octaveOffsets: [-1] }), /octave offset/)
  assert.throws(() => make('wave2/p10-010', {}, { degrees: ['b0', '7', '1'] }), TypeError)
  assert.throws(() => make('wave2/p10-010', { scale: 'major' }), TypeError)
})

test('swing and dotted overlays reverse both pitches and durations', () => {
  for (const [id, ticks] of [
    ['014', [8, 4, 8, 4]],
    ['018', [9, 3, 9, 3]],
  ]) {
    const rhythm = read('wave3/p22-' + id).pattern
    const f = make('arpeggio', { rhythm })
    const r = make('arpeggio', { rhythm, reverse: true })
    assert.deepEqual(
      f.events.map((e) => e.duration),
      ticks,
    )
    assert.deepEqual(
      r.events.map((e) => e.duration),
      [...ticks].reverse(),
    )
    assert.deepEqual(pitches(r), pitches(f).reverse())
    assert.equal(r.occurrences[0].duration, 24)
    assert.throws(() => tiles(f), /mixed durations/)
    assert.equal(musicXML(f).match(id === '014' ? /<tuplet type="start"/g : /<dot\/>/g).length, 2)
  }
})
test('ties sustain the same attack and accents follow reversed pulses', () => {
  const rhythm = read('wave3/p22-029').pattern
  for (const reverse of [false, true]) {
    const score = make('triads', { rhythm, reverse })
    assert.deepEqual(
      score.events.slice(0, 4).map((e) => e.tie),
      [undefined, 'start', 'stop', undefined],
    )
    assert.deepEqual(score.events[1].pitches, score.events[2].pitches)
    assert.equal(musicXML(score).match(/<tied type="stop"/g).length, 7)
    const accents = make('wave3/p22-040', { reverse })
    assert.deepEqual(
      accents.events.filter((e) => e.accent).map((e) => e.onset),
      reverse ? [6, 24, 42] : [0, 18, 36],
    )
    assert.equal(musicXML(accents).match(/<accent\/>/g).length, 3)
  }
})
test('malformed rhythms fail before export', () => {
  for (const steps of [
    [{ value: 'eighth', rest: true }],
    [{ value: 'quarter', tie: true }],
    [{ value: 'swing-long' }],
    [{ value: '16th-triplet' }],
    [{ value: 'quarter', rest: true, accent: true }],
  ])
    assert.throws(() => make('wave3/p22-003', {}, { steps }), /Invalid|Incomplete|hit count/)
  assert.throws(() => make('wave3/p22-001', { meter: [3, 4] }), /barline/)
})

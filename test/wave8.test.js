import assert from 'node:assert/strict'
import test from 'node:test'
import { wave7, wave8 } from '../catalogue/index.js'
import { generate, musicXML } from '../src/index.js'
import { build, keysFor, preset } from '../explorer/model.js'

const family = prefix => wave8.filter(row => row.id.startsWith(prefix))
const byId = Object.fromEntries(wave8.map(row => [row.id, generate(row.document)]))
const tones = event => event.pitches.map(pitch => pitch.midi)
const pitchClasses = values => [...new Set(values.map(midi => ((midi % 12) + 12) % 12))].sort((a, b) => a - b)
const intervals = pitches => pitches.slice(1).map((midi, i) => midi - pitches[i])
const onsets = score => score.groups.map(group => score.parts.flatMap(part =>
  part.events.filter(event => event.onset === group.onset).flatMap(tones)).sort((a, b) => a - b))

test('Wave 8 covers all 75 proposed IDs and transposes every part together', () => {
  for (const [prefix, first, last] of [['P07', 2, 25], ['P12', 1, 29], ['P13', 1, 22]]) {
    assert.deepEqual(family(prefix).map(row => row.id), Array.from({ length: last - first + 1 }, (_, i) =>
      prefix + '-' + String(i + first).padStart(3, '0')))
  }
  for (const row of wave8) {
    const state = preset(row)
    const original = byId[row.id]
    const keys = keysFor(state)
    assert.equal(keys.length, 12, row.id)
    for (const key of keys) {
      const forward = build({ ...state, key }).score
      const reverse = build({ ...state, key, reverse: true }).score
      const shift = forward.root.midi - original.root.midi
      for (const [i, part] of forward.parts.entries()) {
        const backward = reverse.parts[i].events
        assert.deepEqual(part.events.map(event => tones(event).map(midi => midi - shift)),
          original.parts[i].events.map(tones), row.id + ' ' + key)
        assert.deepEqual(backward.map(tones), part.events.toReversed().map(tones), row.id)
        assert.deepEqual(backward.map(event => event.duration), part.events.toReversed().map(event => event.duration), row.id)
      }
    }
  }
})

test('drop voicings lower the requested voices of each close inversion exactly one octave', () => {
  const close = [[60, 64, 67, 71], [64, 67, 71, 72], [67, 71, 72, 76], [71, 72, 76, 79]]
  for (const [id, drops] of [['P07-013', [2]], ['P07-014', [3]], ['P07-015', [2, 4]]]) {
    assert.deepEqual(onsets(byId[id]), close.map(voicing =>
      voicing.map((pitch, index) => pitch - (drops.includes(4 - index) ? 12 : 0)).sort((a, b) => a - b)), id)
  }
})

test('quartal, quintal, shell and upper voicings keep their written intervals', () => {
  assert.deepEqual(onsets(byId['P07-016']).map(intervals), [[5, 6], [5, 5], [5, 5], [6, 5], [5, 5], [5, 5], [5, 5]])
  assert.deepEqual(onsets(byId['P07-017']).map(intervals), [[7, 7], [7, 7], [7, 6], [7, 7], [7, 7], [7, 7], [6, 7]])
  assert.deepEqual(onsets(byId['P07-007']).map(intervals), [[7], [6], [7]])
  assert.deepEqual(onsets(byId['P07-008']).map(intervals), [[15, 7, 4], [16, 6, 4], [16, 7, 3]])
  assert.deepEqual(onsets(byId['P07-009']).map(intervals), [[10, 5, 6], [22, 6, 5], [11, 5, 5]])
  assert.deepEqual(onsets(byId['P07-010']).map(intervals), [[3], [10], [4], [10]])
  assert.deepEqual(onsets(byId['P07-011']).map(intervals), [[4, 7], [3, 7], [3, 7], [4, 7], [4, 6], [3, 7], [3, 7]])
  assert.deepEqual(onsets(byId['P07-012']).map(intervals), [[11, 5], [10, 5], [10, 5], [11, 5], [10, 6], [10, 5], [10, 5]])
  assert.deepEqual(byId['P07-018'].parts[0].events.map(event => intervals(tones(event))), Array(4).fill([4, 3]))
  assert.deepEqual(byId['P07-024'].groups.map((_, i) => pitchClasses(onsets(byId['P07-024'])[i]
    .map(mark => mark - tones(byId['P07-024'].parts[1].events[i])[0]))), [[0, 4, 7], [0, 3, 6, 9], [0, 3, 7, 10], [0, 3, 6, 9], [0, 3, 7, 10]])
})

test('slash bass follows the written pitch and crosses MusicXML and group labels', () => {
  const row = wave8.find(row => row.id === 'P07-022')
  const original = byId[row.id]
  assert.deepEqual(original.occurrences.map(group => group.chord), ['C', 'C/B', 'Am', 'Am/G', 'F'])
  assert.match(musicXML(original), /<kind>major<\/kind><bass><bass-step>B<\/bass-step><\/bass>/)
  const flat = build({ ...preset(row), key: 'F' }).score
  assert.deepEqual(flat.occurrences.map(group => group.chord), ['F', 'F/E', 'Dm', 'Dm/C', 'Bb'])
  const g = build({ ...preset(row), key: 'D' }).score
  assert.match(musicXML(g), /<bass><bass-step>C<\/bass-step><bass-alter>1<\/bass-alter><\/bass>/)
  const bad = structuredClone(row.document)
  bad.pattern.groups[1].chord.bass = 'b9'
  assert.throws(() => generate(bad), TypeError)
})

test('Wave 7 study spellings avoid double accidentals throughout transposition', () => {
  for (const row of wave7.filter(row => row.document.pattern.spelling === 'simple')) {
    const presetSettings = preset(row)
    for (const key of keysFor(presetSettings)) {
      const score = build({ ...presetSettings, key }).score
      assert.ok(score.parts.every(part => part.events.every(event =>
        event.pitches.every(pitch => Math.abs(pitch.alter) < 2))), row.id + ' ' + key)
      for (const group of score.groups.filter(group => group.harmony?.kind === 'major')) {
        const event = score.parts[0].events.find(event => event.onset === group.onset)
        if (event?.pitches.length === 3)
          assert.ok(event.pitches.some(pitch => pitch.name === group.harmony.root.name), row.id + ' ' + key)
      }
    }
  }
})

// Written concert pitches outside the chord on numbered beats. The teaching
// notes identify each as an enclosure, scale colour or explicit altered tension.
const tensions = {
  '003': '1.3:F',
  '006': '1.1:Db 1.3:F 2.1:Ab',
  '007': '1.4:Ab 2.1:F#',
  '008': '1.1:Bb 1.3:D 2.1:D 2.3:F# 3.1:F 3.3:A',
  '009': '1.2:B 1.4:D 2.2:F',
  '010': '1.2:D# 1.4:F# 2.2:B',
  '014': '1.1:E 2.1:A 2.4:Ab',
  '023': '1.2:Bb 1.3:C# 1.4:E',
  '024': '1.2:A 1.3:C#',
  '025': '1.4:A',
  '026': '1.1:A 1.2:E',
  '028': '1.1:F 1.3:D# 2.1:D 2.3:Gb',
}
const jazzChords = {
  major: [0, 4, 7], 'major-sixth': [0, 4, 7, 9], 'major-seventh': [0, 4, 7, 11],
  'minor-sixth': [0, 3, 7, 9], 'minor-seventh': [0, 3, 7, 10], 'half-diminished': [0, 3, 6, 10],
  dominant: [0, 4, 7, 10], 'dominant-flat-ninth': [0, 4, 7, 10, 1],
  'dominant-sharp-five': [0, 4, 8, 10], 'altered-dominant': [0, 4, 10, 1, 3, 6, 8],
  'major-sharp-eleventh': [0, 4, 7, 11, 6],
}

test('jazz lines land on chord tones except for the indicated tensions, then hold a chord tone', () => {
  for (const row of family('P12')) {
    const score = byId[row.id]
    const beats = score.ticksPerQuarter
    const line = score.parts[0].events.filter(event => !event.rest)
    const context = event => score.groups.slice(0, event.group).findLast(group => group.harmony).harmony
    const fits = event => {
      const chord = context(event)
      return jazzChords[chord.kind].includes((event.pitches[0].midi - chord.root.midi + 120) % 12)
    }
    const heard = line.filter(event => event.onset % beats === 0 && !fits(event))
      .map(event => [1 + Math.floor(event.onset / score.bar), 1 + (event.onset % score.bar) / beats].join('.') +
        ':' + event.pitches[0].name)
    assert.equal(heard.join(' '), tensions[row.id.slice(-3)] ?? '', row.id)
    assert.ok(fits(line.at(-1)), row.id)
    assert.ok(line.at(-1).duration >= beats * 2, row.id)
    const registerDrops = line.slice(1).flatMap((event, i) =>
      Math.abs(event.pitches[0].midi - line[i].pitches[0].midi) > 12
        ? [[line[i].pitches[0].pitch, event.pitches[0].pitch]] : [])
    assert.deepEqual(registerDrops, row.id === 'P12-027' ? [['Bb4', 'Ab3']] : [], row.id)
  }
})

test('pedal ties join successive bars and the three-beat jazz motif returns to beat one', () => {
  for (const [id, part, bars] of [['P13-010', 1, 4], ['P13-011', 0, 4], ['P13-012', 1, 2],
    ['P13-014', 1, 4], ['P13-015', 1, 4], ['P13-016', 1, 4], ['P13-017', 1, 4], ['P13-019', 2, 4]]) {
    const score = byId[id]
    const pedal = score.parts[part].events
    assert.deepEqual(pedal.map(event => event.tie), ['start', ...Array(bars - 2).fill('continue'), 'stop'], id)
    assert.deepEqual(pedal.map(event => event.duration), Array(bars).fill(score.bar), id)
    assert.deepEqual(pedal.map(tones), Array(bars).fill(tones(pedal[0])), id)
  }
  const score = byId['P12-029']
  assert.deepEqual(score.parts[0].events.filter(event => event.pitches[0].midi === 60)
    .map(event => event.onset), [0, 36, 72, 108, 144])
})

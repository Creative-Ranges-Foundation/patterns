import assert from 'node:assert/strict'
import test from 'node:test'
import { wave11 } from '../catalogue/index.js'
import { generate, musicXML } from '../src/index.js'
import { brassFingering } from '../src/study.js'
import { build, linkedSettings } from '../explorer/model.js'
import { parsePitch } from '../src/music.js'

const rowFor = id => wave11.find(row => row.id === id)
const forRow = (id, instrument, reverse = false) => build(linkedSettings({ pattern: id, instrument, reverse }).settings)
const notes = score => score.parts.flatMap(part => part.events.flatMap(event => event.pitches))

test('Wave 11 closes every keyboard and voice/wind/brass row with a separate awaiting-teacher example', () => {
  for (const [family, length] of [[19, 37], [20, 42]])
    assert.deepEqual(wave11.filter(row => row.id.startsWith('P' + family)).map(row => row.id),
      Array.from({ length }, (_, i) => 'P' + family + '-' + String(i + 1).padStart(3, '0')))
  assert.ok(wave11.every(row => row.status === 'awaiting-teacher'))
  assert.equal(new Set(wave11.map(row => row.instruction)).size, 79)
})

test('keyboard fingers fit single-hand stacks, mirror correctly and give exact combined rhythms', () => {
  for (const row of wave11.slice(0, 37)) for (const part of generate(row.document).parts) {
    for (const event of part.events) {
      if (event.rest) continue
      const fingers = event.pitches.flatMap(note => note.keyFinger.split('–'))
      assert.equal(new Set(fingers).size, fingers.length, row.id)
      assert.ok(event.pitches.at(-1).midi - event.pitches[0].midi <= 12, row.id)
      if (event.pitches.length > 1) assert.ok(fingers.every((finger, i) => i === 0 ||
        (part.name === 'left' ? finger < fingers[i - 1] : finger > fingers[i - 1])), row.id)
    }
  }
  assert.equal(notes(forRow('P19-002', undefined, true).score)[0].keyFinger, '5–4')
  const mirror = forRow('P19-019').score.parts
  assert.deepEqual(mirror[0].events.map(event => event.pitches[0].keyFinger), mirror[1].events.map(event => event.pitches[0].keyFinger))
  assert.deepEqual(mirror[0].events.map((event, i) => event.pitches[0].midi + mirror[1].events[i].pitches[0].midi),
    Array(8).fill(112))
  for (const [id, right, left] of [['P19-036', [0, 12], [0, 8, 16]], ['P19-037', [0, 8, 16], [0, 6, 12, 18]]])
    assert.deepEqual(forRow(id).score.parts.map(part => part.events.map(event => event.onset)), [right, left])
  const held = forRow('P19-001').score.parts
  for (const event of held[1].events) {
    const moving = held[0].events.find(hit => hit.onset === event.onset)
    assert.deepEqual([...event.pitches, ...moving.pitches].map(note => note.keyFinger).sort(), ['1', '2', '3', '4', '5'])
  }
})

test('wind written notes, sounding notes and XML transpositions match independent intervals', () => {
  const expected = {
    trumpet: [2, 54, 79], horn: [7, 60, 79], trombone: [0, 40, 65], flute: [0, 60, 84],
    clarinet: [2, 52, 84], alto: [9, 58, 89],
  }
  for (const row of wave11.filter(row => row.instruments.some(id => expected[id]))) {
    for (const id of row.instruments) for (const reverse of row.document.pattern.reverseReason ? [false] : [false, true]) {
      const { score, xml } = forRow(row.id, id, reverse)
      const [interval, low, high] = expected[id]
      const printed = [...xml.matchAll(/<pitch><step>([A-G])<\/step>(?:<alter>(-?\d)<\/alter>)?<octave>(\d)<\/octave><\/pitch>/g)]
        .map(([, step, alter, octave]) => parsePitch(step + octave).midi + Number(alter ?? 0))
      assert.equal(Number(xml.match(/<chromatic>(-?\d+)<\/chromatic>/)?.[1] ?? 0), -interval || 0, row.id)
      assert.deepEqual(printed, notes(score).map(note => note.midi + interval), row.id + ' ' + id)
      assert.ok(printed.every(midi => midi >= low && midi <= high), row.id + ' ' + id)
      assert.match(xml, id === 'trombone' ? /<sign>F<\/sign>/ : /<sign>G<\/sign>/)
    }
  }
  assert.deepEqual(notes(forRow('P20-034', 'clarinet').score).slice(0, 3).map(note => note.written.pitch), ['Bb4', 'B4', 'Bb4'])
  assert.deepEqual(notes(forRow('P20-034', 'flute').score).slice(0, 3).map(note => note.written.pitch), ['E4', 'E5', 'E4'])
})

test('brass combinations and slide positions match written reference tables by partial', () => {
  const table = {
    trumpet: [[60, 2, '0'], [55, 2, '1+3'], [62, 3, '1+3'], [64, 3, '1+2'], [67, 3, '0'],
      [68, 4, '2+3'], [69, 4, '1+2'], [70, 4, '1'], [71, 4, '2'], [72, 4, '0'], [79, 8, '1+3']],
    trombone: [[46, 2, '1'], [48, 3, '6'], [50, 3, '4'], [51, 3, '3'], [53, 3, '1'],
      [55, 4, '4'], [57, 4, '2'], [58, 4, '1'], [40, 2, '7']],
  }
  for (const [instrument, rows] of Object.entries(table))
    for (const [pitch, partial, expected] of rows) assert.equal(brassFingering(instrument, pitch, partial), expected)
  assert.throws(() => brassFingering('trumpet', 82, 7), RangeError)
  assert.deepEqual(notes(forRow('P20-036', 'trumpet').score).map(note => note.brass), Array(6).fill('1+3'))
  assert.deepEqual(notes(forRow('P20-040', 'trombone').score).map(note => note.brass), ['1', '6', '4', '3', '1', '4', '2', '1'])
})

test('vocal ranges, lyrics, breaths and forward-only cues survive the documented controls', () => {
  for (const row of wave11.filter(row => row.instruments[0] === 'voice')) {
    const high = forRow(row.id, 'high').score
    const low = forRow(row.id, 'low').score
    assert.deepEqual(notes(low).map(note => note.midi), notes(high).map(note => note.midi - 7), row.id)
    for (const part of high.parts) for (const [i, event] of part.events.entries()) {
      if (event.lyric) assert.equal(event.pitches.length, 1, row.id)
      if (event.breath) assert.ok(part.events[i + 1]?.rest || !part.events[i + 1], row.id)
    }
  }
  const syllables = forRow('P20-019', 'high', true).score.parts[0].events
  assert.deepEqual(syllables.slice(0, 4).map(event => event.lyric.text), ['do', 'sol', 'mi', 'do'])
  assert.match(forRow('P20-021', 'high').xml, /<syllabic>begin<\/syllabic>.*hel/)
  assert.match(forRow('P20-020', 'high').xml, /<extend type="start"\/>/)
  assert.equal((forRow('P20-005', 'high').xml.match(/<glissando type="start"/g) ?? []).length, 6)
  assert.throws(() => {
    const { pattern, exercise } = rowFor('P20-020').document
    generate({ version: 1, pattern, exercise: { ...exercise, reverse: true } })
  }, /Ah starts/)
  for (const reverse of [false, true]) {
    const { score } = forRow('P20-042', 'trumpet', reverse)
    assert.deepEqual(score.parts[0].events.filter(event => event.hairpin).map(event => event.hairpin), ['rise', 'fall'])
    assert.deepEqual(score.parts[0].events.filter(event => event.dynamic).map(event => event.dynamic), ['p', 'f', 'p'])
    assert.match(musicXML(score), /<wedge type="crescendo"\/>/)
    assert.match(musicXML(score), /<wedge type="diminuendo"\/>/)
  }
})

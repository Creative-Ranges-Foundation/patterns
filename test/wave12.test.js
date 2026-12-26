import assert from 'node:assert/strict'
import { test } from 'node:test'
import { wave12 } from '../catalogue/index.js'
import { generate, generateTask, musicXML } from '../src/index.js'
import { build, preset } from '../explorer/model.js'
import { ticksPerQuarter } from '../src/timing.js'

const number = row => Number(row.id.slice(-3))
const attempts = row => Array.from({ length: row.document.exercise.task.variants.length + 1 },
  (_, i) => generateTask(row.document, i))
const notes = (score, group) => score.parts[0].events
  .filter(event => event.group === group).flatMap(event => event.pitches)
const midi = notes => notes.map(note => note.midi)
const classes = pitches => pitches.slice(1).map(pitch => (pitch - pitches[0] + 12) % 12).join(',')
const intervals = ['', 'Minor second', 'Major second', 'Minor third', 'Major third', 'Perfect fourth',
  'Tritone', 'Perfect fifth', 'Minor sixth', 'Major sixth', 'Minor seventh', 'Major seventh', 'Octave']
const triads = { '4,7': 'Major', '3,7': 'Minor', '3,6': 'Diminished', '4,8': 'Augmented' }
const sevenths = { '4,7,11': 'Major seventh', '4,7,10': 'Dominant seventh', '3,7,10': 'Minor seventh',
  '3,6,10': 'Half-diminished seventh', '3,6,9': 'Diminished seventh' }

test('all 54 tasks have original purpose, valid responses and isolated learner exports', () => {
  assert.deepEqual(wave12.map(number), Array.from({ length: 54 }, (_, i) => i + 1))
  assert.equal(new Set(wave12.map(row => row.instruction)).size, wave12.length)
  for (const row of wave12) {
    const doc = row.document
    const base = generateTask(doc)
    assert.deepEqual(generate(doc), base.learner)
    assert.deepEqual(build(preset(row)).score, base.learner)
    const reverse = () => generateTask({ ...doc, exercise: { ...doc.exercise, reverse: true } })
    if (doc.exercise.task.reverseReason) assert.throws(reverse, { message: doc.exercise.task.reverseReason })
    else assert.deepEqual(reverse().answer.choice, generateTask(doc).answer.choice)
    for (const attempt of attempts(row)) {
      const { audio, answer, learner, notation, timing, kind } = attempt
      assert.ok(audio.events.some(event => audio.voices ? !event.rest : event.pitches.length), row.id)
      assert.ok(Math.abs(timing.bar / ticksPerQuarter(audio) -
        audio.exercise.meter[0] * 4 / audio.exercise.meter[1]) < 1e-9, row.id)
      assert.equal(timing.beatTicks[0], 0)
      const xml = musicXML(learner)
      assert.ok(!xml.includes(answer.text))
      if (!notation) {
        assert.doesNotMatch(xml, /<pitch>|<unpitched>|<harmony>|<beats>/, row.id)
        assert.equal((xml.match(/<measure /g) ?? []).length, 4, row.id)
      }
      if (kind === 'identify') assert.ok(attempt.choices.includes(answer.choice), row.id)
      if (kind === 'create') assert.ok(answer.criteria, row.id)
    }
  }
})

test('recognition answers follow from pitches, bass, accents, gaps and beat divisions', () => {
  const lookup = {
    5: task => [1, 2].map(group => {
      const [low, high] = midi(notes(task.audio, group))
      return intervals[high - low].toLowerCase()
    }).join(' and '),
    6: task => 'Degree ' + [1, null, 2, null, 3, 4, null, 5, null, 6, null, 7][notes(task.audio, 2)[0].midi % 12],
    10: task => midi(notes(task.audio, 2))[2] - notes(task.audio, 1)[0].midi === 4 ? 'Major' : 'Minor',
    11: task => lookup[2](task),
    12: task => triads[classes(midi(notes(task.audio, 1)))],
    13: task => sevenths[classes(midi(notes(task.audio, 1)))],
    14: task => ['Root position', 'First inversion', 'Second inversion'][
      [0, 4, 7].indexOf(Math.min(...midi(notes(task.audio, 2))) % 12)],
    15: task => lookup[12](task),
    17: task => task.answer.score.parts[0].events.find(event => {
      const heard = task.audio.parts[0].events.find(other => other.onset === event.onset)
      return event.pitches.length && !heard.pitches.length
    }).pitches[0].step,
    30: task => task.audio.parts.at(-1).events[1].pitches[0].step === 'F' ? 'Subdominant' : 'Dominant',
    37: task => ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'][
      'CDEFGAB'.indexOf(notes(task.audio, 2)[0].step)],
    40: task => notes(task.audio, 2).toSorted((a, b) => a.midi - b.midi)[0].step,
    48: task => 'Beat ' + (task.audio.events.find(event => event.group === 2 && event.rest).onset /
      ticksPerQuarter(task.audio) - 3),
    49: task => ({ 2: 'Two eighth notes', 3: 'Three triplet eighths', 4: 'Four sixteenth notes' })[
      task.audio.events.filter(event => event.group === 2 && event.voice === 'clap' && !event.rest).length / 4],
    50: task => 'Beat ' + (task.audio.events.find(event => event.accent).onset / ticksPerQuarter(task.audio) + 1),
    51: task => {
      const pulses = task.audio.events.filter(e => e.group === 1 && e.voice === 'pulse' && !e.rest)
      const claps = task.audio.events.filter(e => e.group === 1 && e.voice === 'clap' && !e.rest)
      return claps.length / pulses.length === 3 ? '6/8' : pulses.length + '/4'
    },
  }
  lookup[2] = lookup[3] = lookup[4] = task => {
    const [first, second] = midi(notes(task.audio, 1))
    return intervals[Math.abs(second - first)]
  }
  for (const row of wave12.filter(row => lookup[number(row)])) for (const attempt of attempts(row)) {
    const read = lookup[number(row)](attempt)
    assert.equal(read?.toLowerCase(), attempt.answer.choice.toLowerCase(), row.id)
  }
  for (const { answer } of attempts(wave12[18]))
    assert.deepEqual(answer.stages.map(score => score.measures.length), [2, 3, 4])
  for (const n of [2, 3, 4]) assert.equal(new Set(attempts(wave12[n - 1]).map(task => task.answer.choice)).size, 12)
  for (const n of [35, 36]) {
    const steps = attempts(wave12[n - 1])
    assert.equal(new Set(steps.map(task => task.answer.choice)).size, 12)
    for (const { answer, audio } of steps) {
      const next = notes(answer.score, 3)[0]
      const heard = notes(audio, 2).at(-1)
      assert.equal((next.midi - heard.midi + 12) % 12, n === 35 ? 7 : 5)
      assert.equal(next.pitch.slice(0, -1), answer.choice)
    }
  }
})

test('four-part cadences have ordered voices without moving in parallel fifths or octaves', () => {
  for (const row of wave12.slice(28, 34)) for (const { answer } of attempts(row)) {
    const parts = answer.score.parts
    const columns = parts[0].events.map((_, i) => parts.map(part => part.events[i].pitches[0].midi))
    const tonic = columns[0].at(-1)
    for (const [i, chord] of columns.entries()) {
      assert.equal(chord.length, 4)
      assert.ok(chord.every((pitch, voice) => voice === 0 || pitch < chord[voice - 1]), row.id)
      if (i === 0) continue
      const previous = columns[i - 1]
      for (let upper = 0; upper < 3; upper++) for (let lower = upper + 1; lower < 4; lower++) {
        const before = (previous[upper] - previous[lower]) % 12
        const after = (chord[upper] - chord[lower]) % 12
        const a = Math.sign(chord[upper] - previous[upper])
        const b = Math.sign(chord[lower] - previous[lower])
        assert.ok(!(a && a === b && before === after && [0, 7].includes(before)), row.id)
      }
    }
    if (number(row) < 31) continue
    assert.equal(columns.length, 4, row.id + ' length must not hint at the cadence')
    const [penultimate, last] = columns.slice(-2).map(chord => (chord.at(-1) - tonic + 12) % 12)
    const cadence = last === 7 ? 'Imperfect' : last === 9 ? 'Interrupted' : penultimate === 5 ? 'Plagal' : 'Perfect'
    assert.equal(cadence, answer.choice, row.id)
  }
})

test('motif answers preserve or transform the independently measured pitch and duration sequence', () => {
  for (const row of wave12.slice(22, 28)) {
    const { answer } = generateTask(row.document)
    const line = answer.score.parts[0].events.filter(e => e.pitches.length)
    const original = line.slice(0, 4)
    const result = line.slice(4)
    const length = e => e.duration
    const pitch = e => e.pitches[0].pitch
    const n = number(row)
    assert.deepEqual(result.map(length), n === 26 ? original.map(length).reverse() :
      original.map(event => length(event) * (n === 27 ? 2 : n === 28 ? 0.5 : 1)))
    assert.deepEqual(result.map(pitch), ({
      24: ['F4', 'G4', 'B4', 'A4'],
      25: ['E4', 'D4', 'B3', 'C4'],
      26: original.map(pitch).reverse(),
    })[n] ?? original.map(pitch))
  }
})

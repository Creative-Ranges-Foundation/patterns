import assert from 'node:assert/strict'
import { test } from 'node:test'
import { wave9 } from '../catalogue/index.js'
import { build, linkedSettings, preset } from '../explorer/model.js'
import { isUnpitched, tunings } from '../src/fretted.js'
import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

const row = id => wave9.find(entry => entry.id === id)
const events = score => score.parts.flatMap(part => part.events)

function checkFrets(score) {
  const open = tunings[score.instrument]
  for (const event of events(score)) {
    const pitches = event.pitches.filter(pitch => pitch.string)
    assert.equal(new Set(pitches.map(pitch => pitch.string)).size, pitches.length, score.patternId)
    for (const { midi, string, fret } of pitches) {
      assert.equal(open.at(string - 1) + fret, midi, score.patternId)
      if (score.instrument === 'banjo' && string === 5) assert.equal(fret, 0, score.patternId)
      if (event.technique === 'harmonic') assert.equal(fret, 12, score.patternId)
    }
    const frets = pitches.map(pitch => pitch.fret).filter(Boolean)
    if (frets.length) assert.ok(Math.max(...frets) - Math.min(...frets) <= (Math.min(...frets) < 7 ? 4 : 5), score.patternId)
  }
}

test('Wave 9 fretted events preserve playable strings, pitches and technique when reversed', () => {
  for (const entry of wave9) {
    const forward = generate(entry.document)
    const reverse = generate({ ...entry.document, exercise: { ...entry.document.exercise, reverse: true } })
    for (const score of [forward, reverse]) checkFrets(score)
    for (const [i, part] of forward.parts.entries()) {
      const original = part.events.toReversed().map(event => event.technique ?? null)
      assert.deepEqual(reverse.parts[i].events.map(event => event.technique ?? null), original, entry.id)
    }
    const ticks = events(forward).filter(event => isUnpitched(event.technique))
    for (const click of ticks) assert.deepEqual(click.pitches, [], entry.id)
    if (ticks.length) {
      assert.equal((musicXML(forward).match(/<unpitched>/g) ?? []).length, ticks.length, entry.id)
      assert.throws(() => tiles(forward), UnsupportedTilesError, entry.id)
    }
  }
})

test('compatible strums keep the same rhythm on Guitar and Ukulele and resolve old links', () => {
  for (const entry of wave9.filter(entry => entry.instruments.includes('ukulele'))) {
    const state = preset(entry)
    assert.equal(state.instrument, entry.id === 'P16-021' ? 'ukulele' : 'guitar')
    for (const reverse of [false, true]) {
      const guitar = build({ ...state, instrument: 'guitar', reverse }).score
      const ukulele = build({ ...state, instrument: 'ukulele', reverse }).score
      checkFrets(guitar)
      checkFrets(ukulele)
      const rhythm = score => events(score).map(({ onset, duration, stroke, technique, accent }) =>
        ({ onset, duration, stroke, technique, accent }))
      assert.deepEqual(rhythm(guitar), rhythm(ukulele), entry.id)
      assert.ok(events(ukulele).flatMap(event => event.pitches).every(pitch => pitch.midi >= 60 && pitch.midi <= 81), entry.id)
    }
  }
  const legacy = linkedSettings({ pattern: 'P16-004', instrument: 'ukulele' }).settings
  assert.equal(legacy.pattern, 'p16-004')
  assert.equal(build(legacy).score.instrument, 'guitar')
})

test('tumbao pickup and held changes survive the reverse barline', () => {
  const { document } = row('P14-041')
  const forward = generate(document)
  const backward = generate({ ...document, exercise: { ...document.exercise, reverse: true } })
  assert.deepEqual(forward.measures.map(measure => measure.duration), [12, 48, 48, 48, 48])
  assert.deepEqual(backward.measures.map(measure => measure.duration), [48, 48, 48, 48, 12])
  assert.equal(events(forward)[0].tie, 'start')
  assert.equal(events(forward)[1].tie, 'stop')
  assert.equal(events(backward).at(-1).tie, 'stop')
  assert.equal(events(backward).at(-2).tie, 'start')
  for (const score of [forward, backward]) assert.equal(events(score).filter(event => event.tie === 'start').length, 4)
})

test('the montuno accents land on 2–3 son clave and the keyboard figures are distinct', () => {
  const score = generate(row('P15-037').document)
  assert.deepEqual(score.parts[0].events.filter(event => event.accent).map(event => event.onset), [12, 24, 48, 66, 84])
  const tunes = ['P15-025', 'P15-026', 'P15-027', 'P15-028'].map(id => generate(row(id).document))
  assert.ok(tunes.every(score => score.parts[0].events.reduce((sum, event) => sum + event.duration, 0) === 96))
  assert.equal(new Set(tunes.map(score => score.parts[0].events.map(event => event.pitches.at(-1)?.midi).join())).size, 4)
})

test('written frets reject a wrong pitch, duplicated string and unsupported harmonic fret', () => {
  const source = row('P17-032').document
  for (const [step, patch] of [[0, { fret: 11 }], [2, { string: [1, 1], fret: [3, 3], tones: ['5', '5'], fingers: ['i', 'm'], stroke: 'D' }], [0, { string: 1 }]]) {
    const document = structuredClone(source)
    Object.assign(document.pattern.parts[0].steps[step], patch)
    assert.throws(() => generate(document))
  }
})

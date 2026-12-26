// Integration checks for rendered scores and native Note·Tiles.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { pilot, wave1Additions, wave2, wave3, wave4, wave5, wave6, wave7, wave8, wave9, wave10, wave11 } from '../catalogue/index.js'
import { checkVoiceReference } from './voice-references.js'
import { percussionVoices } from '../src/voices.js'
import { checkStrokeReference } from './stroke-references.js'
import { ticksPerQuarter } from '../src/timing.js'
import { isUnpitched, techniqueMarks } from '../src/fretted.js'
import { checkPartReference } from './part-references.js'
import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

const [, , first, second] = process.argv
const onlyWave4 = first === '--wave4'
const onlyWave5 = first === '--wave5'
const onlyWave6 = first === '--wave6'
const onlyWave7 = first === '--wave7'
const onlyWave8 = first === '--wave8'
const onlyWave11 = first === '--wave11'
const onlyWave10 = first === '--wave10'
const onlyWave9 = first === '--wave9'
const verovioDist = onlyWave4 || onlyWave5 || onlyWave6 || onlyWave7 || onlyWave8 || onlyWave9 || onlyWave10 || onlyWave11 ? 'node_modules/pepperscore/dist/verovio' : second
if (!verovioDist)
  throw new Error('Supply compiled Tiles directory and Verovio dist directory, or run with --wave4, --wave5, --wave6 --wave7, --wave8 or --wave9, --wave10 or --wave11 [pack directory]')
const { default: create } = await import(pathToFileURL(resolve(verovioDist, 'verovio-module.mjs')))
const { VerovioToolkit } = await import(pathToFileURL(resolve(verovioDist, 'verovio.mjs')))
const toolkit = new VerovioToolkit(await create())
function checkLegacy(tileBuild) {
  let rendered = 0
  let playable = 0
  const skipped = new Map()
  const require = createRequire(import.meta.url)
  const { parseSheetJson, deriveMidi } = require(resolve(tileBuild, 'designer/json.js'))
  const { itemsToPlayback } = require(resolve(tileBuild, 'audio/pitch.js'))
  function check(name, exercise = {}, pattern = {}) {
    const doc = JSON.parse(readFileSync(new URL('../examples/' + name + '.json', import.meta.url)))
    Object.assign(doc.exercise, exercise)
    Object.assign(doc.pattern, pattern)
    const score = generate(doc)
    assert.ok(toolkit.loadData(musicXML(score)))
    const pages = Array.from({ length: toolkit.getPageCount() }, (_, i) => toolkit.renderToSVG(i + 1))
    assert.equal(
      (pages.join('').match(/class="note"/g) || []).length,
      score.events.flatMap((e) => e.pitches).length,
    )
    rendered++
    try {
      const sheet = tiles(score)
      const parsed = parseSheetJson(JSON.stringify(sheet))
      assert.deepEqual(deriveMidi(parsed), sheet.midi)
      assert.deepEqual(
        itemsToPlayback(parsed.items).map((e) => e.midi),
        score.events.map((e) => e.pitches[0]?.midi ?? null),
      )
      playable++
    } catch (error) {
      if (!(error instanceof UnsupportedTilesError)) throw error
      const reason = error.message.split(' at ')[0]
      skipped.set(reason, (skipped.get(reason) ?? 0) + 1)
    }
  }

  for (const name of ['arpeggio', 'triads', 'block', 'alberti', 'thirds', 'rhythm', 'with-rests'])
    check(name)
  check('triads', { duration: 'eighth-triplet' })
  for (const tonic of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')) {
    for (const scale of ['major', 'natural-minor', 'melodic-minor', 'harmonic-minor']) {
      const key = scale !== 'major' && tonic === 'Db' ? 'C#' : tonic
      for (const offsets of [
        [0, 2, 4],
        [0, 2, 4, 6],
      ])
        check('triads', { tonic: key + '4', scale }, { offsets })
    }
  }

  assert.equal(rendered, 104)
  assert.ok(playable >= 42, 'Fewer compatible sheets than the v1 baseline')

  const baseline = playable
  for (const row of pilot) {
    const before = playable
    check(row.example)
    assert.equal(playable, before + 1, row.name)
    check(row.example, { reverse: true })
  }
  console.log({
    rendered,
    playable,
    skipped,
    pilotRendered: rendered - 104,
    pilotPlayable: playable - baseline,
  })

  const beforeWave = playable
  for (const row of wave1Additions) {
    check(row.example)
    check(row.example, { reverse: true })
  }
  assert.equal(rendered - 128, 160)
  assert.equal(playable - beforeWave, 113)
  console.log({ addedScores: rendered - 128, addedPlayable: playable - beforeWave, skipped })

  const beforeSecond = playable
  for (const row of wave2) {
    check(row.example)
    check(row.example, { reverse: true })
  }
  assert.equal(rendered, 360)
  assert.equal(playable - beforeSecond, 61)
  console.log({ rendered, wave2Playable: playable - beforeSecond })
  const beforeThird = playable
  for (const row of wave3) {
    check(row.example)
    check(row.example, { reverse: true })
  }
  assert.equal(rendered, 410)
  assert.equal(playable - beforeThird, 22)
  console.log({ rendered, wave3Playable: playable - beforeThird })
}

function checkWave4(pack) {
  let scores = 0
  let tileCount = 0
  let fingerCount = 0
  let strokes = 0
  const read = (file) => readFileSync(file, 'utf8')
  for (const row of wave4) {
    for (const reverse of [false, true]) {
      const { pattern, exercise } = row.document
      const base = pack && resolve(pack, row.id + '-' + row.slug, exercise.id + (reverse ? '_rev' : ''))
      const input = base ? JSON.parse(read(base + '.json')) : {
        ...row.document, exercise: { ...exercise, reverse },
      }
      assert.equal(Boolean(input.exercise.reverse), reverse)
      const score = generate(input)
      checkPartReference(score, row.reference, pattern.strokes === 'pendulum')
      const xml = base ? read(base + '.musicxml') : musicXML(score)
      if (base) {
        assert.equal(xml, musicXML(score))
        assert.deepEqual(JSON.parse(read(base + '.events.json')), score)
      }
      assert.ok(toolkit.loadData(xml), row.id)
      assert.ok(toolkit.getPageCount() > 0)
      const svg = Array.from({ length: toolkit.getPageCount() }, (_, i) => toolkit.renderToSVG(i + 1)).join('')
      const events = score.parts.flatMap((part) => part.events)
      const notes = events.flatMap((e) => e.pitches)
      assert.equal((svg.match(/class="note"/g) ?? []).length, notes.length, row.id)
      assert.equal((svg.match(/class="staff"/g) ?? []).length,
        score.occurrences.length * (score.instrument === 'piano' ? score.parts.length : 1), row.id)
      const visibleFingers = Array.from(svg.matchAll(/<tspan[^>]*>([pima])<\/tspan>/g), ([_, finger]) => finger)
      const fingers = notes.flatMap((note) => note.finger ? [note.finger] : [])
      assert.deepEqual(visibleFingers.sort(), fingers.sort(), row.id)
      fingerCount += fingers.length
      for (const [stroke, glyph] of [['D', 'E610'], ['U', 'E612']]) {
        const count = events.filter((e) => e.stroke === stroke).length
        assert.equal((svg.match(new RegExp('<use xlink:href="#' + glyph + '-', 'g')) ?? []).length,
          count, row.id)
        strokes += count
      }
      // Inspect the encoded notes and rests after checking the parts against the hand-written fixtures.
      const noteXMLs = Array.from(xml.matchAll(/(<direction placement="below"><direction-type><words halign="center" font-size="x-small">p<\/words><\/direction-type><\/direction>\s*)?<note>(.*?)<\/note>/g),
        ([, thumb, note]) => ({ thumb, note }))
      const tag = (fragment, name) => fragment.match(new RegExp('<' + name + '(?: [^>]*)?>([^<]+)</' + name + '>'))?.[1]
      const parts = score.instrument === 'piano' && score.parts.length === 2
        ? ['right', 'left'].map((name) => score.parts.find((part) => part.name === name)) : [...score.parts].reverse()
      const expectedNotes = score.occurrences.flatMap(({ degree }) => parts.flatMap((part) =>
        part.events.filter((event) => event.group === degree).flatMap((event) =>
          (event.pitches.length ? event.pitches : [null]).map((pitch) => ({
            duration: event.duration,
            pitch: pitch?.pitch,
            ...(pitch?.string && { string: pitch.string, fret: pitch.fret }),
            finger: pitch?.finger,
          })),
        ),
      ))
      assert.deepEqual(noteXMLs.map(({ note, thumb }) => {
        const step = tag(note, 'step')
        const alter = Number(tag(note, 'alter') ?? 0)
        const string = tag(note, 'string')
        return {
          duration: Number(tag(note, 'duration')),
          pitch: step && step + (alter < 0 ? 'b' : '#').repeat(Math.abs(alter)) + tag(note, 'octave'),
          ...(string && { string: Number(string), fret: Number(tag(note, 'fret')) }),
          finger: thumb ? 'p' : tag(note, 'fingering'),
        }
      }), expectedNotes, row.id)
      const xmlCounts = (selector) => xml.split(selector).length - 1
      const mutedHeads = events.filter((e) => e.mute).reduce((sum, e) => sum + e.pitches.length, 0)
      assert.equal(xmlCounts('<notehead>x</notehead>'), mutedHeads)
      assert.equal((svg.match(/<use xlink:href="#E0A9-/g) ?? []).length, mutedHeads, row.id)
      if (score.instrument === 'guitar') {
        assert.equal(xmlCounts('<string>'), notes.length)
        assert.equal(xmlCounts('<fret>'), notes.length)
        if (score.parts.length === 2) {
          assert.equal((svg.match(/class="layer"/g) ?? []).length, score.occurrences.length * 2)
          assert.ok(xmlCounts('<stem>up</stem>') && xmlCounts('<stem>down</stem>'))
        }
      }
      scores++
      try {
        const sheet = tiles(score)
        if (base) assert.deepEqual(JSON.parse(read(base + '.tiles.json')), sheet)
        tileCount++
      } catch (error) {
        if (!(error instanceof UnsupportedTilesError)) throw error
        if (base) assert.equal(read(base + '.tiles-unavailable.txt').trim(), error.message)
      }
    }
  }
  assert.equal(scores, 108)
  console.log({ wave4Rendered: scores, wave4Playable: tileCount, visibleFingerings: fingerCount, visibleStrokes: strokes })
}

function checkWave5(pack) {
  let scores = 0
  let visibleSticking = 0
  let graceCount = 0
  let accentCount = 0
  let tupletCount = 0
  let buzzCount = 0
  const read = (file) => readFileSync(file, 'utf8')
  const count = (text, regex) => (text.match(regex) ?? []).length
  for (const row of wave5) {
    for (const reverse of [false, true]) {
      const { exercise } = row.document
      const base = pack && resolve(pack, row.id + '-' + row.slug, exercise.id + (reverse ? '_rev' : ''))
      const input = base ? JSON.parse(read(base + '.json')) : {
        ...row.document, exercise: { ...exercise, reverse },
      }
      assert.equal(Boolean(input.exercise.reverse), reverse, row.id)
      const score = generate(input)
      checkStrokeReference(score, row.reference)
      const xml = base ? read(base + '.musicxml') : musicXML(score)
      assert.equal(xml, musicXML(score))
      if (base) assert.deepEqual(JSON.parse(read(base + '.events.json')), score, row.id)
      assert.match(xml, new RegExp('<divisions>' + ticksPerQuarter(score) + '</divisions>'))
      assert.match(xml, /<sign>percussion<\/sign>/)
      assert.doesNotMatch(xml, /<key>|<pitch>/)
      const notes = Array.from(xml.matchAll(/<note>(.*?)<\/note>/g), ([, note]) => note)
      assert.deepEqual(notes.map(note => ({
        hand: note.match(/<fingering placement="below">([RL])<\/fingering>/)?.[1],
        duration: Number(note.match(/<duration>(\d+)<\/duration>/)?.[1] ?? 0),
        grace: note.includes('<grace '),
        accent: note.includes('<accent placement="above"/>'),
        rest: note.includes('<rest/>'),
      })), score.events.flatMap(event => [
        ...(event.graces ?? []).map(g => ({ hand: g.hand, duration: 0, grace: true, accent: false, rest: false })),
        { hand: event.hand, duration: event.duration, grace: false, accent: !!event.accent, rest: !!event.rest },
      ]), row.id)
      assert.ok(toolkit.loadData(xml), row.id)
      const pages = toolkit.getPageCount()
      assert.ok(pages > 0)
      const svg = Array.from({ length: pages }, (_, i) => toolkit.renderToSVG(i + 1)).join('')
      const hands = score.events.flatMap(e => e.hand ? [...(e.graces ?? []).map(g => g.hand), e.hand] : [])
      const sticking = Array.from(svg.matchAll(/<tspan font-size="[^"]+">([RL])<\/tspan>/g), ([, hand]) => hand)
      const graces = score.events.reduce((sum, e) => sum + (e.graces?.length ?? 0), 0)
      const accents = score.events.filter(e => e.accent).length
      const tuplets = score.events.filter(e => e.tuplet === 'start').length
      const buzzes = score.events.filter(e => e.buzz).length
      assert.deepEqual(sticking, hands, row.id)
      assert.equal(count(svg, /class="note"/g), hands.length, row.id)
      assert.equal(count(svg, /class="notehead">\s*<use [^>]*scale\(0\.54, 0\.54\)"/g), graces, row.id)
      assert.equal(count(svg, /class="artic"/g), accents, row.id)
      const drags = score.events.filter(e => e.graces?.length === 2).length
      const smallBeam = /class="beam">\s*<polygon [^>]+\/>\s*<polygon [^>]+\/>\s*<g [^>]+class="note">\s*<g class="notehead">\s*<use [^>]*scale\(0\.54, 0\.54\)"/g
      assert.equal(count(svg, smallBeam), drags, row.id + ' beamed drags')
      assert.equal(count(svg, /class="flag">\s*<use [^>]*scale\(0\.54, 0\.54\)"/g),
        graces - 2 * drags, row.id + ' separate flam flags')
      for (const measure of svg.split('class="measure"').slice(1)) {
        const headY = Number(measure.match(/class="notehead">\s*<use [^>]*translate\(\d+, (\d+)\)/)?.[1])
        const accentYs = Array.from(measure.matchAll(/class="artic">\s*<use [^>]*translate\(\d+, (\d+)\)/g),
          ([, y]) => Number(y))
        assert.ok(accentYs.every(y => y < headY), row.id + ' accents above the staff')
        const handYs = Array.from(measure.matchAll(/class="fing">\s*<text [^>]*y="(\d+)"/g), ([, y]) => Number(y))
        assert.ok(!handYs.length || Math.max(...handYs) - Math.min(...handYs) <= 24, row.id + ' aligned hand letters')
      }

      assert.equal(count(svg, /class="tupletBracket"/g), tuplets, row.id)
      assert.equal(count(svg, /<use xlink:href="#E22A-/g), buzzes, row.id)
      assert.doesNotMatch(svg, /-214748\d+|class="ledgerLines/, row.id)
      assert.throws(() => tiles(score), (error) => {
        assert.ok(error instanceof UnsupportedTilesError)
        assert.match(error.message, /unpitched percussion sticking/)
        if (base) assert.equal(read(base + '.tiles-unavailable.txt').trim(), error.message)
        return true
      })
      scores++
      visibleSticking += sticking.length
      graceCount += graces
      accentCount += accents
      tupletCount += tuplets
      buzzCount += buzzes
    }
  }
  assert.equal(scores, 80)
  console.log({ wave5Rendered: scores, wave5Playable: 0, visibleSticking, graceCount, accentCount, tupletCount, buzzCount })
}

function checkWave6(pack) {
  let rendered = 0
  let noteheads = 0
  let tupletNumbers = 0
  let ties = 0
  for (const row of wave6) {
    const forward = generate(row.document)
    for (const reverse of [false, true]) {
      const { exercise } = row.document
      const base = pack && resolve(pack, row.id + '-' + row.slug, exercise.id + (reverse ? '_rev' : ''))
      const read = (suffix) => readFileSync(base + suffix, 'utf8')
      const doc = base ? JSON.parse(read('.json')) : { ...row.document, exercise: { ...exercise, reverse } }
      assert.equal(Boolean(doc.exercise.reverse), reverse)
      const score = generate(doc)
      checkVoiceReference(score, row.reference, forward)
      const xml = musicXML(score)
      if (base) {
        assert.equal(read('.musicxml'), xml)
        assert.deepEqual(JSON.parse(read('.events.json')), score)
      }
      assert.throws(() => tiles(score), (error) => {
        assert.ok(error instanceof UnsupportedTilesError)
        assert.match(error.message, /unpitched percussion voices/)
        if (base) assert.equal(read('.tiles-unavailable.txt').trim(), error.message)
        return true
      })
      assert.doesNotMatch(xml, /<key>|<pitch>/)
      assert.ok(toolkit.loadData(xml), row.id)
      const svg = Array.from({ length: toolkit.getPageCount() }, (_, i) => toolkit.renderToSVG(i + 1)).join('')
      const measures = svg.split('class="measure">').slice(1)
      assert.equal(measures.length, score.bars.length, row.id)
      for (const [i, measure] of measures.entries()) {
        const staff = measure.match(/class="staff">\s*<path d="M\d+ (\d+) L[^>]*>\s*<path d="M\d+ (\d+)/)
        assert.ok(staff, row.id)
        const top = Number(staff[1])
        const stepSize = (Number(staff[2]) - top) / 2
        const layers = measure.split('class="layer">').slice(1)
        assert.equal(layers.length, score.voices.length, row.id)
        for (const [j, layer] of layers.entries()) {
          const voice = score.voices[j]
          const { head, position: [pitch, octave] } = percussionVoices[voice]
          const offset = 7 * (5 - Number(octave)) + 'CDEFGAB'.indexOf('F') - 'CDEFGAB'.indexOf(pitch)
          const events = score.events.filter(event => event.voice === voice && event.group === i + 1)
          const notes = Array.from(layer.matchAll(/class="notehead">\s*<use xlink:href="#(E[0-9A-F]+)-[^"]+" transform="translate\(\d+, (\d+)\)/g))
          assert.equal(notes.length, events.reduce((sum, event) => sum + (!event.rest ? 1 + (event.graces?.length ?? 0) : 0), 0), row.id)
          for (const [, glyph, y] of notes) {
            assert.equal(Number(y), top + offset * stepSize, row.id + ' ' + voice + ' staff position')
            if (head === 'x') assert.match(glyph, /^(E0A[789]|E0B6)$/, row.id + ' cross notehead')
            else assert.match(glyph, /^E0A[234]$/, row.id + ' standard notehead')
          }
          const digits = Array.from(layer.matchAll(/class="tupletNum">([\s\S]*?)<\/g>/g), ([, number]) =>
            [...number.matchAll(/href="#E88([0-9])-/g)].map(([, digit]) => digit).join(''))
          assert.deepEqual(digits, events.filter(e => e.tuplet === 'start').map(e => String(e.ratio[0])), row.id)
          assert.equal([...layer.matchAll(/class="tupletBracket"/g)].length, digits.length, row.id)
          noteheads += notes.length
          tupletNumbers += digits.length
        }
      }
      if (['P22-058', 'P23-056'].includes(row.id)) {
        for (const [, note] of xml.matchAll(/<note[^>]*>([\s\S]*?)<\/note>/g)) {
          if (!note.includes('<fingering')) continue
          const up = note.includes('<stem>up</stem>')
          assert.match(note, new RegExp('<fingering placement="' + (up ? 'above' : 'below') + '">[RL]</fingering>'), row.id)
        }
      }
      if (row.id === 'P22-060') {
        assert.ok(xml.includes('<note print-object="no"><rest>'), row.id)
      }
      if (row.id === 'P23-054') {
        assert.equal([...xml.matchAll(/print-object="no"/g)].length, 12)
        assert.doesNotMatch(svg, /class="rest"/, 'Inactive kit voices must not obscure sounding notes')
      }
      const visibleTies = [...svg.matchAll(/class="tie(?: [^"]*)?"/g)].length
      assert.ok(visibleTies >= score.events.filter(e => e.tie === 'start' || e.tie === 'continue').length, row.id + ' visible ties')
      ties += visibleTies
      rendered++
    }
  }
  assert.equal(rendered, 96)
  console.log({ wave6Rendered: rendered, wave6Playable: 0, noteheads, tupletNumbers, ties })
}

function checkScores(rows, expected, pack) {
  let rendered = 0
  let playable = 0
  let noteheads = 0
  const counts = (svg, name) => [...svg.matchAll(new RegExp('class="' + name + '(?: [^"]*)?"', 'g'))].length
  for (const row of rows) {
    for (const reverse of row.document.pattern.reverseReason ? [false] : [false, true]) {
      const base = pack && resolve(pack, row.id + '-' + row.slug, row.document.exercise.id + (reverse ? '_rev' : ''))
      const read = suffix => readFileSync(base + suffix, 'utf8')
      const input = base ? JSON.parse(read('.json')) : {
        ...row.document, exercise: { ...row.document.exercise, ...(reverse && { reverse }) },
      }
      assert.equal(Boolean(input.exercise.reverse), reverse, row.id)
      const score = generate(input)
      if (base) assert.deepEqual(JSON.parse(read('.events.json')), score, row.id)
      if (row.reference.parts) checkPartReference(score, row.reference)
      else {
        const notes = reverse ? row.reference.notes.toReversed() : row.reference.notes
        assert.deepEqual(score.events.map(event => event.pitches.map(pitch => pitch.pitch).join('+') || '-'), notes, row.id)
        const ticks = row.reference.ticks
        assert.deepEqual(score.events.map(event => event.duration),
          Array.isArray(ticks) ? reverse ? ticks.toReversed() : ticks : notes.map(() => ticks), row.id)
        assert.deepEqual(score.occurrences.map(occurrence => occurrence.chord),
          reverse ? row.reference.chords.toReversed() : row.reference.chords, row.id)
      }
      const xml = musicXML(score)
      if (base) assert.equal(read('.musicxml'), xml, row.id)
      assert.ok(toolkit.loadData(xml), row.id)
      const pages = toolkit.getPageCount()
      assert.ok(pages > 0, row.id)
      const svg = Array.from({ length: pages }, (_, i) => toolkit.renderToSVG(i + 1)).join('')
      const events = score.parts?.flatMap(part => part.events) ?? score.events
      const heads = events.reduce((sum, event) => sum + event.pitches.length, 0)
      const unpitched = events.filter(event => isUnpitched(event.technique)).length
      assert.equal(counts(svg, 'notehead'), heads + unpitched, row.id)
      if (onlyWave11) {
        const marked = (type, predicate) => assert.ok(counts(svg, type) >= events.filter(predicate).length, row.id + ' ' + type)
        marked('syl', event => event.lyric?.text)
        marked('breath', event => event.breath)
        marked('fermata', event => event.fermata)
        marked('gliss', event => event.glide)
        marked('dynam', event => event.dynamic)
        marked('hairpin', event => event.hairpin)
        if (events.some(event => event.lyric?.extend === 'start')) assert.ok(svg.includes('syl'), row.id)
      }
      if (onlyWave9) {
        const harmonics = events.filter(event => event.technique === 'harmonic').length
        assert.equal([...xml.matchAll(/<unpitched>/g)].length, unpitched, row.id)
        assert.equal([...svg.matchAll(/href="#E0A9-/g)].length, unpitched, row.id + ' x noteheads')
        assert.equal([...svg.matchAll(/href="#E0DB-/g)].length, harmonics, row.id + ' diamond noteheads')
        assert.ok(counts(svg, 'artic') >= events.filter(event => event.accent || event.technique === 'staccato').length, row.id)
        for (const technique of new Set(events.map(event => event.technique))) {
          if (techniqueMarks[technique]) assert.ok(svg.includes(techniqueMarks[technique]), row.id + ' ' + technique)
        }
      }
      const ties = events.reduce((total, event) =>
        total + (event.tie === 'start' || event.tie === 'continue' ? event.pitches.length : 0), 0)
      assert.ok(counts(svg, 'tie') >= ties, row.id + ' visible ties')
      if (events.some(event => event.slur)) assert.ok(counts(svg, 'slur'), row.id)
      if (['guitar', 'ukulele', 'banjo'].includes(score.instrument)) {
        assert.equal([...xml.matchAll(/<fret>/g)].length, heads, row.id)
        assert.equal([...xml.matchAll(/<string>/g)].length, heads, row.id)
      }
      noteheads += heads
      try {
        const sheet = tiles(score)
        if (base) assert.deepEqual(JSON.parse(read('.tiles.json')), sheet, row.id)
        assert.deepEqual(sheet.midi.map(note => note.midi),
          events.flatMap(event => event.pitches.map(pitch => pitch.midi)), row.id)
        playable++
      } catch (error) {
        if (!(error instanceof UnsupportedTilesError)) throw error
        if (base) assert.equal(read('.tiles-unavailable.txt').trim(), error.message, row.id)
      }
      rendered++
    }
  }
  assert.equal(rendered, expected)
  console.log({ rendered, playable, noteheads })
}

if (onlyWave11) checkScores(wave11, wave11.reduce((count, row) => count + (row.document.pattern.reverseReason ? 1 : 2), 0), second)
else if (onlyWave10) checkScores(wave10, wave10.reduce((count, row) => count + (row.document.pattern.reverseReason ? 1 : 2), 0), second)
else if (onlyWave9) checkScores(wave9, 194, second)
else if (onlyWave8) checkScores(wave8, 150, second)
else if (onlyWave7) checkScores(wave7, 228, second)
else if (onlyWave6) checkWave6(second)
else if (onlyWave5) checkWave5(second)
else {
  if (!onlyWave4) checkLegacy(first)
  checkWave4(onlyWave4 ? second : undefined)
}

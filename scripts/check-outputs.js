// Optional integration check using external copies of Note·Tiles and Verovio.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { pilot, wave1Additions, wave2, wave3 } from '../catalogue/index.js'
import { generate, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

const [, , tileBuild, verovioDist] = process.argv
if (!tileBuild || !verovioDist)
  throw new Error('Supply compiled Tiles directory and Verovio dist directory')
const require = createRequire(import.meta.url)
const { parseSheetJson, deriveMidi } = require(resolve(tileBuild, 'designer/json.js'))
const { itemsToPlayback } = require(resolve(tileBuild, 'audio/pitch.js'))
const { default: create } = await import(pathToFileURL(resolve(verovioDist, 'verovio-module.mjs')))
const { VerovioToolkit } = await import(pathToFileURL(resolve(verovioDist, 'verovio.mjs')))
const toolkit = new VerovioToolkit(await create())
let rendered = 0
let playable = 0
const skipped = new Map()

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

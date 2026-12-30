import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { exportLibrary } from '../scripts/export-library.js'
import { generateTask } from '../src/index.js'
import { buildPattern, initialSettings, patternText, scoreText } from '../player/settings.js'
import { pretty } from '../player/format.js'

const library = exportLibrary('fixture').patterns

test('browser validator produces the Node score for all 804 catalogue documents', () => {
  const script = `
    import { createHash } from 'node:crypto'
    import { catalogue } from './catalogue/index.js'
    import { generate, generateTask, musicXML } from './src/index.js'
    const hashes = catalogue.map(({ id, document }) => {
      const score = generate(document)
      const task = document.exercise.task && generateTask(document)
      const hash = createHash('sha256').update(JSON.stringify([score, musicXML(score), task])).digest('hex')
      return [id, hash]
    })
    for (const invalid of [{}, { ...catalogue[0].document, exercise: {} }]) {
      try { generate(invalid) } catch (error) { hashes.push(error.message) }
    }
    console.log(JSON.stringify(hashes))
  `
  const run = (...flags) => JSON.parse(execFileSync(process.execPath, [...flags, '--input-type=module', '-e', script],
    { encoding: 'utf8' }))
  const node = run()
  assert.equal(node.length, 806)
  assert.deepEqual(run('--conditions=browser'), node)
})

test('every movable pattern labels the score and tiles for every offered key', () => {
  const movable = library.filter(pattern => pattern.controls.keys.length)
  assert.equal(movable.length, 427)
  for (const pattern of movable) {
    const authored = (pattern.document.exercise.root ?? pattern.document.exercise.tonic).slice(0, -1)
    for (const key of pattern.controls.keys) {
      const result = buildPattern(pattern, initialSettings(pattern, key))
      const changed = key !== authored
      const { title } = result.score.exercise
      const label = pattern.id + ' in ' + key
      if (changed) {
        assert.ok(title.endsWith(' · ' + pretty(key)), label)
        const name = title.split(' · ').slice(0, -1).join(' · ')
        if (pattern.id === 'P15-035')
          assert.equal(name, 'Rootless A and B jazz voicings', label)
        else
          assert.doesNotMatch(name, /\b[A-G](?=[b#♭♯]|\d|m\d|\b)/u, label)
        assert.equal(result.score.root.name, key, label)
      } else {
        assert.equal(title, pattern.document.exercise.title, label)
      }
      const { score } = result
      const events = score.parts?.flatMap(part => part.events) ?? score.events
      const notation = events.flatMap(event => event.pitches.map(pitch => pretty((pitch.written ?? pitch).pitch)))
      const chords = (score.occurrences ?? []).map(event => pretty(event.chord))
      const labels = [title, patternText(pattern, key), ...notation, ...chords]
      assert.doesNotMatch(labels.join(' '), /[A-G]♭*b/u, label)
      const tiles = result.sheet ?? result.preview
      if (tiles) assert.equal(tiles.title, title, label)
    }
  }
})

test('player text counts tie attacks and describes only the offered learner notation', () => {
  const held = library.find(pattern => pattern.id === 'P13-010')
  assert.equal(patternText(held),
    'Held tonic bass in C, 66 beats a minute. Notes: E, G, C, C, F, A, C, G, B, D, E, G, C.')

  const tasks = library.filter(pattern => pattern.document.exercise.task)
  const shown = tasks.filter(pattern => generateTask(pattern.document).notation)
  assert.deepEqual(shown.map(pattern => pattern.id), ['P24-041', 'P24-042', 'P24-043', 'P24-052', 'P24-053', 'P24-054'])
  for (const pattern of shown) {
    const { learner, answer } = generateTask(pattern.document)
    const description = scoreText('Learner notation', learner, { written: true })
    assert.match(description, /^Learner notation, 4\/4 time\. .*Bar 1: /)
    assert.ok(!description.includes(answer.text))
    assert.ok(!description.includes(pattern.story.what))
  }
  for (const pattern of tasks)
    assert.match(patternText(pattern), /^Listening task, \d+ beats a minute\.$/)
})

test('a double flat is displayed with two flat signs', () => {
  const diminished = library.find(pattern => pattern.id === 'P01-003')
  assert.equal(pretty('Abb4'), 'A♭♭4')
  assert.match(patternText(diminished, 'Db'), /D♭, F♭, A♭♭, D♭/)
})

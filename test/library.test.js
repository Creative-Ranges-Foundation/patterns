import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalogue } from '../catalogue/index.js'
import stories from '../catalogue/stories.json' with { type: 'json' }
import { exportLibrary } from '../scripts/export-library.js'

test('library contains the approved documents and only their approved story text', () => {
  const revision = 'fixture-revision'
  const library = exportLibrary(revision)
  assert.equal(library.version, 1)
  assert.equal(library.revision, revision)
  assert.equal(library.patterns.length, 804)
  assert.deepEqual(library.patterns.map(pattern => pattern.id), catalogue.map(row => row.id).sort())
  const [story] = stories.filter(story => story.patterns.length >= 2)
  const [first, second] = story.patterns.map(id => catalogue.find(row => row.id === id))
  const rows = [{ ...first, status: 'awaiting-teacher' }, second]
  const [entry] = exportLibrary(revision, rows, [story]).patterns
  assert.equal(entry.id, second.id)
  assert.equal(entry.document, second.document)
  assert.equal(entry.story.difference, story.differences[second.id])
  assert.ok(!JSON.stringify(entry.story).includes(first.id))
  assert.equal(exportLibrary(revision, rows, [{ ...story, status: 'awaiting-teacher' }]).patterns[0].story, null)
  assert.deepEqual(exportLibrary(revision, [first, second], [story]), exportLibrary(revision, [second, first], [story]))
  assert.equal(library.patterns.find(pattern => pattern.id === 'P22-014').controls.keys.length, 0)
  assert.equal(library.patterns.find(pattern => pattern.id === 'P02-005').controls.tiles, true)
})

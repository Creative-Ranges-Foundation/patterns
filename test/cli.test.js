import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

test('CLI writes distinct outputs and never reuses stale files', (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'patterns-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const run = (example, destination) =>
    spawnSync(process.execPath, ['cli.js', 'examples/' + example + '.json', join(temp, destination)], {
      encoding: 'utf8',
    })
  const result = run('triads', 'score')
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(join(temp, 'score')).sort(), [
    'events.json',
    'score.musicxml',
    'sheet.tiles.json',
  ])
  assert.equal(run('block', 'score').status, 1)
  assert.equal(run('block', 'chords').status, 0)
  assert.match(readFileSync(join(temp, 'chords', 'tiles-unavailable.txt'), 'utf8'), /single line/)
  assert.equal(run('arpeggio.tiles', 'bad').status, 1)
  assert.deepEqual(readdirSync(temp).sort(), ['chords', 'score'])
})

test('reverse CLI tags every file, including unavailable sheet notices', (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'patterns-rev-'))
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  for (const name of ['block', 'rhythm']) {
    const dir = join(temp, name)
    const result = spawnSync(process.execPath, [
      'cli.js',
      'examples/' + name + '.json',
      dir,
      '--reverse',
    ])
    assert.equal(result.status, 0)
    assert.deepEqual(readdirSync(dir).sort(), [
      'events_rev.json',
      'score_rev.musicxml',
      name === 'block' ? 'tiles-unavailable_rev.txt' : 'sheet_rev.tiles.json',
    ])
  }
})

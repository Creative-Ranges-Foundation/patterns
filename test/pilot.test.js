import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, pilot, wave2 } from '../catalogue/index.js'
import { build, normalize, preset } from '../explorer/model.js'

for (const row of catalogue)
  test('catalogue reference and reverse · ' + row.id, () => {
    const settings = preset(row)
    assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(settings))), settings)
    const forward = build(settings)
    assert.deepEqual(forward.input.exercise, row.document.exercise)
    assert.deepEqual(forward.input.pattern, row.document.pattern)
    if (pilot.includes(row) || wave2.includes(row)) assert.ok(forward.sheet)
    for (const reverse of [false, true]) {
      const result = build({ ...settings, reverse })
      const expected = reverse ? [...row.reference.notes].reverse() : row.reference.notes
      assert.deepEqual(
        result.score.events.map((event) => event.pitches[0]?.pitch ?? '-'),
        expected,
      )
      assert.deepEqual(
        result.score.events.map((e) => e.onset),
        expected.map((_, i) => i * row.reference.ticks),
      )
      const sheet = result.sheet ?? result.preview
      assert.ok(sheet)
      assert.deepEqual(
        sheet.items.filter((it) => it.type !== 'arrow').map((it) => it.type),
        expected.map((n) => (n === '-' ? 'pause' : 'note')),
      )
      assert.equal(result.xml.match(/<note>/g).length, expected.length)
    }
  })

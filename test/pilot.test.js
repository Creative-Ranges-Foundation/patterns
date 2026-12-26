import { checkVoiceReference } from '../scripts/voice-references.js'
import { checkStrokeReference } from '../scripts/stroke-references.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, pilot, wave2 } from '../catalogue/index.js'
import { build, normalize, preset } from '../explorer/model.js'

for (const row of catalogue.filter((entry) => !entry.reference.parts))
  test('catalogue reference and reverse · ' + row.id, () => {
    const settings = preset(row)
    assert.deepEqual(normalize(Object.fromEntries(new URLSearchParams(settings))), settings)
    const forward = build(settings)
    assert.deepEqual(forward.input.exercise, row.document.exercise)
    assert.deepEqual(forward.input.pattern, row.document.pattern)
    if (pilot.includes(row) || wave2.includes(row)) assert.ok(forward.sheet)
    for (const reverse of [false, true]) {
      const result = build({ ...settings, reverse })
      if (row.reference.voices) {
        checkVoiceReference(result.score, row.reference, forward.score)
        assert.match(result.reason, /unpitched percussion voices/)
        assert.equal(result.sheet, undefined)
        continue
      }
      if (row.reference.strokes) {
        checkStrokeReference(result.score, row.reference)
        assert.match(result.reason, /unpitched percussion/)
        assert.equal(result.sheet, undefined)
        continue
      }
      const expected = reverse ? [...row.reference.notes].reverse() : row.reference.notes
      assert.deepEqual(
        result.score.events.map(event => event.pitches.map(pitch => pitch.pitch).join('+') || '-'),
        expected,
      )
      const ticks = Array.isArray(row.reference.ticks)
        ? [...row.reference.ticks]
        : expected.map(() => row.reference.ticks)
      if (reverse) ticks.reverse()
      assert.deepEqual(
        result.score.events.map((e) => e.duration),
        ticks,
      )
      assert.deepEqual(
        result.score.events.map((e) => e.onset),
        ticks.map((_, i) => ticks.slice(0, i).reduce((a, b) => a + b, 0)),
      )
      if (row.document.exercise.texture === 'block' || expected.some(note => note.includes('+'))) {
        assert.match(result.reason, /single line/)
        assert.equal(result.sheet, undefined)
        assert.equal(result.xml.match(/<note>/g).length, expected.flatMap(note => note.split('+')).length)
        continue
      }
      const sheet = result.sheet ?? result.preview
      assert.ok(sheet)
      assert.deepEqual(
        sheet.items.filter((it) => it.type !== 'arrow').map((it) => it.type),
        expected.map((n) => (n === '-' ? 'pause' : 'note')),
      )
      assert.equal(result.xml.match(/<note>/g).length, expected.length)
    }
  })

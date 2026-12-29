import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import Ajv from 'ajv'
import original from '../catalogue/pilot.json' with { type: 'json' }
import { generate, generateTask } from '../src/index.js'
import { checkStrokeReference } from './stroke-references.js'
import { checkVoiceReference } from './voice-references.js'
import { checkPartReference } from './part-references.js'
import { checkStories } from './stories.js'
import stories from '../catalogue/stories.json' with { type: 'json' }

import added from '../catalogue/wave1.json' with { type: 'json' }
import second from '../catalogue/wave2.json' with { type: 'json' }
import third from '../catalogue/wave3.json' with { type: 'json' }
import fourth from '../catalogue/wave4.json' with { type: 'json' }
import fifth from '../catalogue/wave5.json' with { type: 'json' }
import sixth from '../catalogue/wave6.json' with { type: 'json' }
import seventh from '../catalogue/wave7.json' with { type: 'json' }
import sixthAliases from '../catalogue/wave6-aliases.json' with { type: 'json' }
import eighth from '../catalogue/wave8.json' with { type: 'json' }
import seventhAliases from '../catalogue/wave7-aliases.json' with { type: 'json' }
import ninth from '../catalogue/wave9.json' with { type: 'json' }
import tenth from '../catalogue/wave10.json' with { type: 'json' }
import eleventh from '../catalogue/wave11.json' with { type: 'json' }
import twelfth from '../catalogue/wave12.json' with { type: 'json' }
const aliases = [...sixthAliases, ...seventhAliases]
const records = [...original, ...added, ...second, ...third, ...fourth, ...fifth, ...sixth, ...seventh, ...eighth, ...ninth, ...tenth, ...eleventh, ...twelfth]
assert.deepEqual(fifth.map(row => row.id),
  Array.from({ length: 40 }, (_, i) => 'P23-' + String(i + 1).padStart(3, '0')))
assert.deepEqual(['P14', 'P15', 'P16', 'P17'].map((prefix) =>
  fourth.filter((row) => row.id.startsWith(prefix + '-')).length), [15, 15, 12, 12])
assert.equal(third.length, 23)
assert.equal(records.filter(row => row.id.startsWith('P22-') && !sixth.includes(row)).length, 25)
assert.deepEqual(['P22', 'P23'].map(prefix => sixth.filter(row => row.id.startsWith(prefix)).length), [35, 13])
assert.equal(sixthAliases.length, 6)
const text = { type: 'string', pattern: '\\S' }
const list = { type: 'array', minItems: 1, uniqueItems: true, items: text }
const properties = {
  id: { type: 'string', pattern: '^P[0-9]{2}-[0-9]{3}$' },
  slug: { type: 'string', pattern: '^[a-z][a-z0-9-]*$' },
  example: { type: 'string', pattern: '^((?:wave[1-9]|wave1[012])/)?[a-z][a-z0-9-]*$' },
  name: text,
  aliases: list,
  level: { enum: ['Beginner', 'Intermediate', 'Advanced'] },
  prerequisite: text,
  objective: text,
  instruction: text,
  instruments: list,
  status: { enum: ['awaiting-teacher', 'approved'] },
  reference: {
    type: 'object',
    additionalProperties: false,
    required: ['chords'],
    oneOf: [
      { required: ['notes', 'ticks'], not: { anyOf: [{ required: ['parts'] }, { required: ['strokes'] }, { required: ['voices'] }] } },
      { required: ['parts'], not: { anyOf: [{ required: ['notes'] }, { required: ['ticks'] }, { required: ['strokes'] }, { required: ['voices'] }] } },
      { required: ['strokes', 'alternate'], not: { anyOf: [{ required: ['notes'] }, { required: ['ticks'] }, { required: ['parts'] }, { required: ['voices'] }] } },
      { required: ['voices'], not: { anyOf: [{ required: ['notes'] }, { required: ['ticks'] }, { required: ['parts'] }, { required: ['strokes'] }] } },
    ],
    dependencies: { alternate: ['strokes'] },
    properties: {
      attempts: { type: 'array', minItems: 1, items: { type: 'object' } },
      voices: {
        type: 'array', minItems: 1, items: {
          type: 'object', required: ['name', 'bars'], additionalProperties: false,
          properties: {
            name: text,
            bars: { type: 'array', minItems: 1, items: {
              type: 'string', pattern: '^(?:[0-9]+[RL]?>?(?:~[0-9]+)?(?: [0-9]+[RL]?>?(?:~[0-9]+)?)*)?$',
            } },
          },
        },
      },
      alternate: { type: 'boolean' },
      strokes: { type: 'array', minItems: 1, items: {
        type: 'string', pattern: '^\\d+:[1-9]\\d*:(?:-|>?[lr]{0,2}[RL]z?)$',
      } },
      notes: { type: 'array', minItems: 1, items: text },
      ticks: {
        oneOf: [
          { type: 'integer', minimum: 1 },
          { type: 'array', items: { type: 'integer', minimum: 1 } },
        ],
      },
      chords: { type: 'array', items: text },
      parts: {
        type: 'array', minItems: 1, maxItems: 8,
        items: {
          type: 'object', required: ['name', 'bars'], additionalProperties: false,
          properties: {
            name: text,
            bars: { type: 'array', minItems: 1, items: {
              type: 'array', minItems: 1, items: { type: 'string', pattern: '^[1-9][0-9]*:.+$' },
            } },
          },
        },
      },
    },
  },
}
const validate = new Ajv().compile({
  type: 'array',
  minItems: 293 + seventh.length + eighth.length + ninth.length + tenth.length + eleventh.length + twelfth.length,
  maxItems: 293 + seventh.length + eighth.length + ninth.length + tenth.length + eleventh.length + twelfth.length,
  items: { type: 'object', required: Object.keys(properties), additionalProperties: false, properties },
})
assert.ok(validate(records), JSON.stringify(validate.errors))
checkStories(stories, records)
const read = (file) => readFileSync(file, 'utf8')
const write = process.argv.includes('--write')
function sync(file, content) {
  if (write) writeFileSync(file, content)
  else assert.ok(read(file) === content, file + ' is stale. Run npm run catalogue')
}
for (const field of ['id', 'slug', 'name', 'example'])
  assert.equal(new Set(records.map((row) => row[field])).size, records.length, field)
assert.deepEqual(
  [1, 2, 3, 4, 5, 6].map((n) => records.filter((r) => !seventh.includes(r) && r.id.startsWith('P0' + n + '-')).length),
  [25, 12, 20, 10, 12, 10],
)
assert.deepEqual(
  ['P08', 'P09', 'P10', 'P11'].map(
    (prefix) => second.filter((r) => r.id.startsWith(prefix + '-')).length,
  ),
  [8, 8, 10, 10],
)
const imports = [
  '// Generated by npm run catalogue. Edit the catalogue records and referenced examples.',
  "import added from './wave1.json' with {type:'json'}",
  "import original from './pilot.json' with {type:'json'}",
  "import second from './wave2.json' with {type:'json'}",
  "import third from './wave3.json' with {type:'json'}",
  "import fourth from './wave4.json' with {type:'json'}",
  "import fifth from './wave5.json' with {type:'json'}",
  "import sixth from './wave6.json' with {type:'json'}",
  "import seventh from './wave7.json' with {type:'json'}",
  "import twelfth from './wave12.json' with {type:'json'}",
  "import eleventh from './wave11.json' with {type:'json'}",
  "import tenth from './wave10.json' with {type:'json'}",
  "import ninth from './wave9.json' with {type:'json'}",
  "import eighth from './wave8.json' with {type:'json'}",
  "import sixthAliases from './wave6-aliases.json' with {type:'json'}",
  "import seventhAliases from './wave7-aliases.json' with {type:'json'}",
  'export const catalogueAliases = [...sixthAliases,...seventhAliases]',
  'const records = [...original,...added,...second,...third,...fourth,...fifth,...sixth,...seventh,...eighth,...ninth,...tenth,...eleventh,...twelfth]',
]
const summary = [
  '## Twelve-pattern pilot',
  '',
  '| Pattern | Reference exercise | Level | Review |',
  '|---|---|---|---|',
]
const ids = new Set()
const relationships = []
const previousCount = records.length - seventh.length - eighth.length - ninth.length - tenth.length - eleventh.length - twelfth.length
let ledger = read('LEDGER.md')
for (const [i, row] of records.entries()) {
  if (i === original.length) summary.push('', '## Wave 1 additions', '', ...summary.slice(2, 4))
  if (i === original.length + added.length) summary.push('', '## Wave 2', '', ...summary.slice(2, 4))
  if (i === previousCount - third.length - fourth.length - fifth.length - sixth.length)
    summary.push('', '## Wave 3 additions', '', ...summary.slice(2, 4))
  if (i === previousCount - fourth.length - fifth.length - sixth.length)
    summary.push('', '## Wave 4', '', ...summary.slice(2, 4))
  if (i === previousCount - fifth.length - sixth.length) summary.push('', '## Wave 5', '', ...summary.slice(2, 4))
  if (i === previousCount - sixth.length) summary.push('', '## Wave 6', '', ...summary.slice(2, 4))
  if (i === previousCount) summary.push('', '## Wave 7', '', ...summary.slice(2, 4))
  if (i === previousCount + seventh.length) summary.push('', '## Wave 8', '', ...summary.slice(2, 4))
  if (i === previousCount + seventh.length + eighth.length) summary.push('', '## Wave 9', '', ...summary.slice(2, 4))
  if (i === previousCount + seventh.length + eighth.length + ninth.length) summary.push('', '## Wave 10', '', ...summary.slice(2, 4))
  if (i === previousCount + seventh.length + eighth.length + ninth.length + tenth.length)
    summary.push('', '## Wave 11', '', ...summary.slice(2, 4))
  if (i === records.length - twelfth.length) summary.push('', '## Wave 12', '', ...summary.slice(2, 4))
  const file = 'examples/' + row.example + '.json'
  const doc = JSON.parse(read(file))
  assert.equal(doc.pattern.id, row.id)
  assert.ok(!ids.has(doc.exercise.id))
  ids.add(doc.exercise.id)
  const task = doc.exercise.task
  const score = task ? generateTask(doc).answer.score : generate(doc)
  relationships.push([score.focusChords, [...new Set(score.occurrences.map(occurrence => occurrence.chord))]])
  if (task) {
    assert.equal(row.reference.attempts.length, task.variants.length + 1, row.id)
    for (const [i, ref] of row.reference.attempts.entries()) {
      const { answer } = generateTask(doc, i)
      if (ref.parts) checkPartReference(answer.score, ref)
      else checkVoiceReference(answer.score, ref)
    }
  } else if (row.reference.voices) {
    checkVoiceReference(score, row.reference)
    checkVoiceReference(generate({ ...doc, exercise: { ...doc.exercise, reverse: true } }), row.reference, score)
  } else if (row.reference.strokes) {
    checkStrokeReference(score, row.reference)
    checkStrokeReference(generate({ ...doc, exercise: { ...doc.exercise, reverse: true } }), row.reference)
  } else if (row.reference.parts) {
    checkPartReference(score, row.reference)
    if (!doc.pattern.reverseReason) checkPartReference(generate({ ...doc, exercise: { ...doc.exercise, reverse: true } }),
      row.reference, doc.pattern.strokes === 'pendulum')
  } else {
    if (seventh.includes(row)) {
      const reverse = generate({ ...doc, exercise: { ...doc.exercise, reverse: true } })
      assert.deepEqual(reverse.events.map(event => event.pitches.map(note => note.pitch).join('+') || '-'),
        row.reference.notes.toReversed(), row.id)
    }
    assert.deepEqual(
      score.events.map((e) => e.pitches.map((n) => n.pitch).join('+') || '-'),
      row.reference.notes,
      row.id,
    )
    const ticks = Array.isArray(row.reference.ticks)
      ? row.reference.ticks
      : row.reference.notes.map(() => row.reference.ticks)
    assert.deepEqual(
      score.events.map((e) => e.duration),
      ticks,
      row.id,
    )
  }
  assert.deepEqual(
    score.occurrences.map((o) => o.chord),
    row.reference.chords,
    row.id,
  )
  let onset = 0
  for (const e of score.voices ? score.events.filter(event => event.voice === score.voices[0]) : score.events) {
    assert.equal(e.onset, onset)
    onset += e.duration
  }
  if (third.includes(row)) assert.equal(onset, score.bar, row.id)
  imports.push(`import example${i} from '../${file}' with {type:'json'}`)
  summary.push(
    `| ${row.id} · ${row.name} | [${doc.exercise.id} · ${doc.exercise.title}](${file}) | ${row.level} | ${row.status === 'approved' ? 'Approved' : 'Awaiting teacher'} |`,
  )
  const line = ledger.split('\n').find((s) => s.startsWith('| ' + row.id + ' |'))
  assert.ok(line, row.id)
  ledger = ledger.replace(line, line.replace(/\| [^|]* \|$/, `| [example](${file}) |`))
}
imports.push(
  `const examples = [${records.map((_, i) => 'example' + i).join(', ')}]`,
  `const relationships = ${JSON.stringify(relationships)}`,
  'export const catalogue = records.map((row,i)=>({...row,document:examples[i],focus:relationships[i][0],contains:relationships[i][1]}))',
  'export const pilot = catalogue.slice(0,original.length)',
  'export const wave1Additions = catalogue.slice(original.length, original.length + added.length)',
  'export const wave2 = catalogue.slice(original.length + added.length, original.length + added.length + second.length)',
  `export const wave4 = catalogue.slice(${previousCount} - fourth.length - fifth.length - sixth.length, ${previousCount} - fifth.length - sixth.length)`,
  `export const wave5 = catalogue.slice(${previousCount} - fifth.length - sixth.length, ${previousCount} - sixth.length)`,
  `export const wave6 = catalogue.slice(${previousCount} - sixth.length, ${previousCount})`,
  "export const kit = wave6.filter(row=>row.instruments.includes('drum kit'))",
  `export const wave3 = catalogue.slice(0, ${previousCount} - sixth.length).filter(row=>row.id.startsWith('P22-'))`,
  `export const wave1 = catalogue.slice(0,${previousCount}).filter(row=>/^P0[1-6]-/.test(row.id))`,
  `export const wave7 = catalogue.slice(${previousCount}, ${previousCount + seventh.length})`,
  `export const wave8 = catalogue.slice(${previousCount + seventh.length}, ${previousCount + seventh.length + eighth.length})`,
  `export const wave9 = catalogue.slice(${previousCount + seventh.length + eighth.length}, ${previousCount + seventh.length + eighth.length + ninth.length})`,
  `export const wave10 = catalogue.slice(${previousCount + seventh.length + eighth.length + ninth.length}, ${records.length - eleventh.length - twelfth.length})`,
  `export const wave11 = catalogue.slice(${records.length - eleventh.length - twelfth.length}, ${records.length - twelfth.length})`,
  `export const wave12 = catalogue.slice(${records.length - twelfth.length})`,
)
const aliasIds = new Set()
for (const { id, name, target } of aliases) {
  assert.ok(!aliasIds.has(id) && !records.some(row => row.id === id), id)
  assert.ok(records.some(row => row.id === target), target)
  aliasIds.add(id)
  const line = ledger.split('\n').find(s => s.startsWith('| ' + id + ' | ' + name + ' |'))
  assert.ok(line, id)
  ledger = ledger.replace(line, line.replace(/\| [^|]* \|$/, `| alias of ${target} |`))
}
assert.deepEqual(['P14', 'P15', 'P16', 'P17'].map(prefix => ninth.filter(row => row.id.startsWith(prefix)).length),
  [34, 25, 18, 20])
assert.doesNotMatch(ledger, /^\| P1[4-7]-[0-9]{3} \|.*\| proposed \|$/m)
assert.doesNotMatch(ledger, /^\| P(?:22|23)-[0-9]{3} \|.*\| proposed \|$/m)
assert.equal(seventh.length + seventhAliases.length, 125)
assert.ok(seventhAliases.every(alias => alias.reason))
assert.doesNotMatch(ledger, /^\| P(?:0[1-689]|1[01])-[0-9]{3} \|.*\| proposed \|$/m)
sync('catalogue/index.js', imports.join('\n') + '\n')
const marker = '<!-- pilot -->'
const end = '<!-- /pilot -->'
const block = marker + '\n' + summary.join('\n') + '\n' + end
if (ledger.includes(marker)) assert.ok(ledger.includes(end), 'Missing pilot end marker')
sync(
  'LEDGER.md',
  ledger.includes(marker)
    ? ledger.replace(/<!-- pilot -->[\s\S]*?<!-- \/pilot -->/, block)
    : ledger.trimEnd() + '\n\n' + block + '\n',
)
console.log('Validated', records.length, 'records and reference performances,', stories.length, 'stories')

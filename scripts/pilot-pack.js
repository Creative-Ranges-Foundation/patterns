import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pilot, wave1, wave1Additions, wave2, wave3, wave4, wave5, wave6, wave7, wave8, wave9, wave10, wave11, wave12 } from '../catalogue/index.js'
import { generate, generateTask, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'

const [group = 'pilot', destination] = process.argv.slice(2)
const packs = { pilot, wave1, added: wave1Additions, wave2, wave3, wave4, wave5, wave6, wave7, wave8, wave9, wave10, wave11, wave12 }
if (!Object.hasOwn(packs, group)) throw new Error('Unknown collection ' + group)
const rows = packs[group]
const dest = destination ?? join('out', group)
mkdirSync('out', { recursive: true })
mkdirSync(dest)
const json = (data) => JSON.stringify(data, null, 2) + '\n'
const summary = [
  '# Practice patterns · ' + group,
  '',
  'Teacher review copy. Open MusicXML for the full register. Each _rev file plays the exercise in reverse. A text notice replaces any tile export that would change the music.',
  '',
]
for (const row of rows) {
  const folder = join(dest, row.id + '-' + row.slug)
  mkdirSync(folder)
  const { exercise, pattern } = row.document
  if (exercise.task) {
    const count = exercise.task.variants.length + 1
    summary.push('## ' + row.id + ' · ' + row.name, '', row.objective, '', exercise.task.prompt, '',
      'Prerequisite · ' + row.prerequisite, '', 'Attempts · ' + count, '')
    for (const reverse of exercise.task.reverseReason ? [false] : [false, true]) {
      const input = reverse ? { ...row.document, exercise: { ...exercise, reverse } } : row.document
      const name = exercise.id + (reverse ? '_rev' : '')
      const attempts = Array.from({ length: count }, (_, i) => generateTask(input, i))
      for (const [i, attempt] of attempts.entries()) {
        const base = join(folder, name + (i ? '-' + (i + 1) : ''))
        writeFileSync(base + '-learner.musicxml', musicXML(attempt.learner))
        writeFileSync(base + '-answer.musicxml', musicXML(attempt.answer.score))
      }
      writeFileSync(join(folder, name + '.events.json'), json({ attempts }))
      writeFileSync(join(folder, name + '.json'), json(input))
    }
    continue
  }
  summary.push(
    '## ' + row.id + ' · ' + row.name,
    '',
    exercise.title + ' · ' + exercise.bpm + ' bpm · ' + row.level,
    '',
    row.objective,
    '',
    row.instruction,
    '',
    'Prerequisite · ' + row.prerequisite,
    '',
    'Suggested instruments · ' + row.instruments.join(', '),
    '',
    ...(row.reference.voices
      ? row.reference.voices.map(voice => 'Expected ' + voice.name + ' · ' + voice.bars.join(' | '))
      : row.reference.strokes
      ? ['Expected first figure · ' + row.reference.strokes.join(' '),
          row.reference.alternate ? 'Swap hands on every second figure.' : 'Keep the same lead each figure.']
      : row.reference.parts
      ? row.reference.parts.map((part) =>
          'Expected ' + part.name + ' · ' + part.bars.map((bar) => bar.join(' ')).join(' | '))
      : ['Expected pulses · ' + row.reference.notes.join(' ')]),
    '',
  )
  if (pattern.reverseReason) summary.push('Forward only · ' + pattern.reverseReason, '')
  for (const reverse of pattern.reverseReason ? [false] : [false, true]) {
    const input = {
      version: 1,
      pattern,
      exercise: reverse ? { ...exercise, reverse, title: exercise.title + ' · Reverse' } : exercise,
    }
    const score = generate(input)
    const base = join(folder, exercise.id + (reverse ? '_rev' : ''))
    writeFileSync(base + '.json', json(input))
    writeFileSync(base + '.musicxml', musicXML(score))
    writeFileSync(base + '.events.json', json(score))
    try {
      writeFileSync(base + '.tiles.json', json(tiles(score)))
    } catch (e) {
      if (!(e instanceof UnsupportedTilesError)) throw e
      writeFileSync(base + '.tiles-unavailable.txt', e.message + '\n')
    }
  }
}
writeFileSync(join(dest, 'README.md'), summary.join('\n') + '\n')

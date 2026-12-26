import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { generate, generateTask, musicXML, tiles, UnsupportedTilesError } from './src/index.js'

function run(input, output, reverse) {
  if (!input) throw new Error('Usage: npm run generate -- INPUT.json [NEW_OUTPUT_DIRECTORY] [--reverse]')
  const document = JSON.parse(readFileSync(input, 'utf8'))
  if (reverse) document.exercise.reverse = true
  const task = document.exercise.task && generateTask(document)
  const result = task ? task.learner : generate(document)
  const suffix = result.exercise.reverse ? '_rev' : ''
  const directory = output ?? join('out', result.exercise.id + suffix)
  if (existsSync(directory)) throw new Error('Choose a new output directory: ' + directory)
  const json = (value) => JSON.stringify(value, null, 2) + '\n'
  const files = {
    ['events' + suffix + '.json']: json(result),
    ['score' + suffix + '.musicxml']: musicXML(result),
  }
  if (task) {
    const attempts = [task, ...document.exercise.task.variants.map((_, i) => generateTask(document, i + 1))]
    for (const [i, attempt] of attempts.entries()) {
      const name = 'score' + suffix + (i ? '-' + (i + 1) : '')
      files[name + '.musicxml'] = musicXML(attempt.learner)
      files[name + '-answer.musicxml'] = musicXML(attempt.answer.score)
    }
    files['events' + suffix + '.json'] = json({ attempts })
  } else try {
    files['sheet' + suffix + '.tiles.json'] = json(tiles(result))
  } catch (error) {
    if (!(error instanceof UnsupportedTilesError)) throw error
    files['tiles-unavailable' + suffix + '.txt'] = error.message + '\n'
    console.warn('Tiles skipped:', error.message)
  }
  mkdirSync(directory, { recursive: true })
  for (const [name, data] of Object.entries(files))
    writeFileSync(join(directory, name), data, { flag: 'wx' })
  console.log(directory, Object.keys(files).join(', '))
}

try {
  const args = process.argv.slice(2)
  const [input, output] = args.filter((arg) => arg !== '--reverse')
  run(input, output, args.includes('--reverse'))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

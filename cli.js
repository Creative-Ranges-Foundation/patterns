import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { generate, musicXML, tiles, UnsupportedTilesError } from './src/index.js'

function run(input, output) {
  if (!input) throw new Error('Usage: npm run generate -- INPUT.json [NEW_OUTPUT_DIRECTORY]')
  const result = generate(JSON.parse(readFileSync(input, 'utf8')))
  const directory = output ?? join('out', result.exercise.id)
  if (existsSync(directory)) throw new Error('Choose a new output directory: ' + directory)
  const json = (value) => JSON.stringify(value, null, 2) + '\n'
  const files = { 'events.json': json(result), 'score.musicxml': musicXML(result) }
  try {
    files['sheet.tiles.json'] = json(tiles(result))
  } catch (error) {
    if (!(error instanceof UnsupportedTilesError)) throw error
    files['tiles-unavailable.txt'] = error.message + '\n'
    console.warn('Tiles skipped:', error.message)
  }
  mkdirSync(directory, { recursive: true })
  for (const [name, data] of Object.entries(files))
    writeFileSync(join(directory, name), data, { flag: 'wx' })
  console.log(directory, Object.keys(files).join(', '))
}

try {
  run(...process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

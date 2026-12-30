import { generate, generateTask, musicXML, tiles, UnsupportedTilesError } from '../src/index.js'
import { staticTilePreview } from '../src/outputs.js'
import { transposeProgression } from '../src/parts.js'

export function buildTask(input, variant) {
  const task = generateTask(input, variant)
  return { input, task, score: task.learner, xml: musicXML(task.learner),
    reason: 'Use the learner and answer sheets for this task' }
}

export function withKey(document, key) {
  const { pattern, exercise } = document
  if (!key || key === (exercise.root ?? exercise.tonic)?.slice(0, -1)) return document
  if (pattern.operation === 'parts') return transposeProgression(document, key)
  const field = exercise.root ? 'root' : 'tonic'
  const pitch = exercise[field]
  return { ...document, exercise: { ...exercise, [field]: key + pitch.at(-1),
    ...(exercise.chord && { chord: key + exercise.chord.slice(pitch.length - 1) }) } }
}

export function prepare(input) {
  const { pattern, exercise } = input
  const score = generate(input)
  const result = { input, score, xml: musicXML(score) }
  try {
    result.sheet = tiles(score)
  } catch (error) {
    if (!(error instanceof UnsupportedTilesError)) throw error
    result.reason = error.message
    if (
      score.parts ? score.instrument === 'bass' || (score.measures && score.instrument !== 'guitar')
        : /register|leap/.test(error.message) || pattern.operation === 'timed' ||
          exercise.rhythm?.operation === 'timed'
    ) {
      try {
        result.preview = staticTilePreview(score)
      } catch (previewError) {
        if (!(previewError instanceof UnsupportedTilesError)) throw previewError
        result.reason = previewError.message
      }
    }
  }
  return result
}

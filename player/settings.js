import { generate } from '../src/index.js'
import { buildTask, prepare, withKey } from './build.js'
import { patternName, pretty, titleInKey } from './format.js'
import { percussionVoices } from '../src/voices.js'
import { stickingText } from './sticking.js'

export function initialSettings(pattern, key, bpm) {
  const { controls, document } = pattern
  const tempo = controls.tempo
  return {
    key: controls.keys.includes(key) ? key : undefined,
    tempo: Number.isInteger(bpm) && tempo && bpm >= tempo.min && bpm <= tempo.max
      ? bpm : tempo?.default ?? document.exercise.bpm,
    reverse: Boolean(document.exercise.reverse),
  }
}

function patternInput(pattern, { key, tempo, reverse }) {
  const source = withKey(pattern.document, key)
  const title = source === pattern.document ? source.exercise.title : titleInKey(patternName(pattern, key), key)
  return { ...source, exercise: { ...source.exercise, title, bpm: tempo, reverse } }
}

export function buildPattern(pattern, settings, variant) {
  const input = patternInput(pattern, settings)
  return input.exercise.task ? buildTask(input, variant) : prepare(input)
}

const isAttack = event => event.tie !== 'continue' && event.tie !== 'stop'

function noteNames(event, written = false) {
  if (event.rest || !isAttack(event)) return []
  if (event.pitches.length)
    return event.pitches.map(pitch => pretty(written ? (pitch.written ?? pitch).name : pitch.name))
  if (event.voice) return [percussionVoices[event.voice].label]
  if (event.hand) return [stickingText(event)]
  return event.percussionCue ? [percussionVoices[event.percussionCue].label] : []
}

function writtenNotes(score) {
  const parts = score.parts?.map(({ events }, i) => ({
    name: score.parts.length > 1 ? 'Staff ' + (i + 1) : '',
    events,
  })) ?? (score.voices
    ? score.voices.map(voice => ({ name: percussionVoices[voice].label, events: score.events.filter(e => e.voice === voice) }))
    : [{ events: score.events }])
  const bars = score.measures ?? score.bars
  return parts.map(({ name, events }) => {
    const notation = bars.map(({ onset, duration }, i) => {
      const notes = events.filter(event => event.onset >= onset && event.onset < onset + duration).map(event => {
        const label = isAttack(event) ? noteNames(event, true).join(' and ') || 'rest' : 'held'
        return [event.value, label, event.tie === 'start' && 'tie starts'].filter(Boolean).join(' ')
      })
      return 'Bar ' + (i + 1) + ': ' + notes.join(', ') + '.'
    }).join(' ')
    return (name ? name + '. ' : '') + notation
  }).join(' ')
}

export function scoreText(title, score, { written = false } = {}) {
  if (written) return title + ', ' + score.exercise.meter.join('/') + ' time. ' + writtenNotes(score)
  const key = score.root && !score.instrument?.match(/^(snare|percussion)$/) ? ' in ' + pretty(score.root.name) : ''
  const start = title + key + ', ' + score.exercise.bpm + ' beats a minute.'
  const events = (score.parts?.flatMap(part => part.events) ?? score.events).slice().sort((a, b) => a.onset - b.onset)
  const notes = events.flatMap(event => noteNames(event))
  return notes.length ? start + ' Notes: ' + notes.join(', ') + '.' : start
}

export function patternText(pattern, key, bpm) {
  const settings = initialSettings(pattern, key, bpm)
  if (pattern.document.exercise.task) return 'Listening task, ' + settings.tempo + ' beats a minute.'
  return scoreText(patternName(pattern, settings.key), generate(patternInput(pattern, settings)))
}

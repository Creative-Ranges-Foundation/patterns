import { isUnpitched } from '../src/fretted.js'

export function shape(score) {
  const events = score.parts?.flatMap(part => part.events) ?? score.events
  const lane = score.voices ? event => -score.voices.indexOf(event.voice)
    : score.instrument === 'snare' ? event => event.hand === 'R' ? 1 : 0 : null
  const marks = events.flatMap(event => {
    const heights = lane ? (event.rest || (!score.voices && !event.hand) ? [] : [lane(event)])
      : event.pitches.length ? event.pitches.map(({ midi }) => midi)
        : isUnpitched(event.technique) || event.percussionCue ? [null] : []
    return heights.map(height => ({ onset: event.onset, duration: event.duration, height }))
  })
  const end = Math.max(...events.map(event => event.onset + event.duration))
  const heights = marks.map(mark => mark.height).filter(height => height !== null)
  const low = Math.min(...heights)
  const span = Math.max(...heights) - low || 1
  // Muted strums and taps have no pitch, so they sit along the bottom.
  return marks.map(({ onset, duration, height }) => ({ onset, duration, x: onset / end, width: duration / end,
    y: height === null ? 1 : 1 - (height - low) / span }))
}

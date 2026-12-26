import { barTicks, noteTicks } from './timing.js'

const timing = { resolution: 840 }
export const halves = { whole: 'half', half: 'quarter', quarter: 'eighth', eighth: '16th', '16th': '32nd',
  'dotted-half': 'dotted-quarter', 'dotted-quarter': 'dotted-eighth',
  'quarter-triplet': 'eighth-triplet', 'eighth-triplet': '16th-triplet' }
const other = (hand) => hand === 'R' ? 'L' : 'R'

export function graceStrokes(hand, voice, onset, count) {
  return Array.from({ length: count }, () => ({ hand: other(hand), voice, onset, duration: 0 }))
}

export function mirrorStrokes(events, total) {
  return events.toReversed().map((event) => {
    const onset = total - event.onset - event.duration
    return { ...event, onset, ...(event.graces && { graces: event.graces.map(g => ({ ...g, onset })) }) }
  })
}

function markTuplets(events, bar) {
  for (let i = 0; i < events.length; i++) {
    const { value, onset, duration } = events[i]
    if (onset % bar + duration > bar) throw new Error('Rudiment stroke crosses a barline')
    if (!value.endsWith('-triplet')) continue
    if (events[i + 1]?.value !== value || events[i + 2]?.value !== value)
      throw new Error('Incomplete rudiment triplet')
    if (onset % bar + 3 * duration > bar) throw new Error('Rudiment triplet crosses a barline')
    events[i].tuplet = 'start'
    events[i + 2].tuplet = 'stop'
    i += 2
  }
}

export function generateRudiment(pattern, exercise) {
  const bar = barTicks(exercise.meter, timing)
  const cell = pattern.steps.flatMap(({ value, hand, accent, grace, double, buzz, rest }) => {
    if (rest) return [{ value, rest }]
    if (!double) return [{ value, hand, accent, grace, buzz }]
    const half = halves[value]
    if (!half) throw new Error('Unsupported doubled note value')
    return [{ value: half, hand, accent, grace, double }, { value: half, hand, double }]
  })
  if (cell.every(step => step.rest)) throw new Error('A rudiment requires a stroke')
  let cursor = 0
  const events = Array.from({ length: exercise.repeats }, (_, i) =>
    cell.map(({ value, hand, accent, grace, double, buzz, rest }) => {
      const onset = cursor
      const duration = noteTicks(value, timing)
      cursor += duration
      const event = { group: i + 1, onset, duration, value, pitches: [] }
      if (rest) return { ...event, rest }
      const lead = pattern.alternate && i % 2 ? other(hand) : hand
      const voice = 'snare'
      return { ...event, hand: lead, voice,
        ...(accent && { accent }),
        ...(double && { double }),
        ...(buzz && { buzz }),
        ...(grace && { graces: graceStrokes(lead, voice, onset, grace) }),
      }
    }),
  ).flat()
  if (cursor % bar) throw new Error('Rudiment must fill whole bars')
  const ordered = exercise.reverse ? mirrorStrokes(events, cursor) : events
  markTuplets(ordered, bar)
  return { patternId: pattern.id, exercise: { ...exercise }, ...timing, bar,
    instrument: 'snare', events: ordered, occurrences: [], focusChords: [] }
}

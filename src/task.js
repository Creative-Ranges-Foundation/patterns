import { mergeParts } from './parts.js'
import { barTicks, beatStarts, ticksPerQuarter } from './timing.js'

const end = event => event.onset + event.duration

function project(score, select) {
  const pitched = Boolean(score.parts)
  const names = pitched ? score.parts.map(part => part.name) : score.voices
  const groups = pitched ? score.groups.map(({ group, onset, duration }) => ({ group, onset, duration })) : null
  const groupIds = pitched ? groups.map(group => group.group) : score.bars.map((_, i) => i + 1)
  const { groups: wanted = groupIds, parts = names, omit = [] } = select
  if (wanted.some(group => !groupIds.includes(group)) || parts.some(name => !names.includes(name)))
    throw new Error('Task selection refers to an unknown group or part')
  const eventsFor = (events, name) => {
    const indices = new Map()
    return events.map(event => {
      const index = (indices.get(event.group) ?? 0) + 1
      indices.set(event.group, index)
      if (parts.includes(name) && wanted.includes(event.group) &&
          !omit.some(item => item.group === event.group && item.event === index && (!item.part || item.part === name)))
        return event
      const { onset, duration, value, group, ratio, tupletId, tuplet, voice } = event
      return { onset, duration, value, group, pitches: [], ...(voice && { voice, rest: true }),
        ...(ratio && { ratio, tupletId, tuplet }) }
    })
  }
  if (pitched) {
    const lines = score.parts.map(part => ({ ...part, events: eventsFor(part.events, part.name) }))
    return { ...score, parts: lines, groups, events: mergeParts(lines, groups, end(score.measures.at(-1))),
      occurrences: [], focusChords: [] }
  }
  return { ...score, events: names.flatMap(name =>
    eventsFor(score.events.filter(event => event.voice === name), name)).sort((a, b) => a.onset - b.onset) }
}

function throughGroup(score, last) {
  const groups = score.groups ?? score.bars
  const cutoff = end(groups[last - 1])
  const before = entries => entries.filter(entry => entry.onset < cutoff)
  return { ...score, events: before(score.events),
    ...(score.parts && { parts: score.parts.map(part => ({ ...part, events: before(part.events) })),
      groups: before(score.groups), measures: before(score.measures) }),
    ...(score.bars && { bars: before(score.bars) }) }
}

function blank(score) {
  const meter = [4, 4]
  const duration = barTicks(meter, score)
  const measures = Array.from({ length: 4 }, (_, i) => ({ onset: i * duration, duration }))
  const events = measures.map((measure, i) => ({ ...measure, group: i + 1, value: 'whole', pitches: [] }))
  return { patternId: score.patternId, exercise: { id: score.exercise.id, title: score.exercise.title,
    meter, bpm: score.exercise.bpm, blankTask: true }, resolution: ticksPerQuarter(score), bar: duration,
    fifths: 0, instrument: 'pitched', occurrences: [], focusChords: [], events,
    parts: [{ name: 'Response', clef: score.voices ? 'percussion' : 'G', events }],
    groups: measures.map((measure, i) => ({ ...measure, group: i + 1 })), measures }
}

export function taskAttempt(document, index, render) {
  const { exercise: { task, ...exercise }, pattern } = document
  if (!task || !Number.isInteger(index) || index < 0 || index > task.variants.length)
    throw new RangeError('Unknown task variant')
  if (exercise.reverse && task.reverseReason) throw new Error(task.reverseReason)
  const variant = index ? task.variants[index - 1] : {}
  const { parts, voices, groups, meter, tonic, ...overrides } = variant
  const { kind, prompt, heard, hidden, response, answer, choices, stages, set } = { ...task, ...overrides }
  if (kind === 'identify' && (!choices?.includes(answer.choice) || choices.length < 2))
    throw new Error('An identify task needs a correct choice among its options')
  if (kind === 'create' && !answer.criteria) throw new Error('A create task needs success criteria')
  const score = render({ version: document.version, pattern: { ...pattern,
    ...(parts && { parts }), ...(voices && { voices }), ...(groups && { groups }) },
  exercise: { ...exercise, ...(meter && { meter }), ...(tonic && { tonic }) } })
  const sounded = project(score, heard)
  const audio = heard.groups ? throughGroup(sounded, Math.max(...heard.groups)) : sounded
  const learner = hidden === 'notes' ? blank(score) : project(score, hidden === 'unheard' ? heard : {})
  learner.exercise = { ...learner.exercise, prompt }
  const beatTicks = beatStarts(score.exercise, score)
  const timing = { beatTicks, bar: barTicks(score.exercise.meter, score), countIn: response.countIn, bars: response.bars }
  return { kind, prompt, set, choices, audio, learner, notation: hidden !== 'notes', timing,
    reverseReason: task.reverseReason,
    answer: { ...answer, score, stages: stages?.map(groups => throughGroup(project(score, { groups }), Math.max(...groups))) ?? [] } }
}

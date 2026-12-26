import { barTicks, noteTicks } from './timing.js'
import { graceStrokes, halves, mirrorStrokes } from './rudiments.js'

// Percussion positions use MusicXML display pitch solely as a staff coordinate.
export const percussionVoices = {
  clap: { label: 'Clap', position: 'B4', head: 'x', stem: 'up', sound: 'clap' },
  pulse: { label: 'Pulse', position: 'E4', head: 'x', stem: 'down', sound: 'pulse' },
  right: { label: 'Right hand', position: 'A5', head: 'normal', stem: 'up', sound: 'right' },
  left: { label: 'Left hand', position: 'G4', head: 'normal', stem: 'down', sound: 'left' },
  snare: { label: 'Snare', position: 'C5', head: 'normal', stem: 'up', sound: 'snare' },
  kick: { label: 'Kick', position: 'F4', head: 'normal', stem: 'down', sound: 'kick' },
  hat: { label: 'Hi-hat', position: 'G5', head: 'x', stem: 'up', sound: 'hat' },
  ride: { label: 'Ride', position: 'F5', head: 'x', stem: 'up', sound: 'ride' },
  tom1: { label: 'High tom', position: 'E5', head: 'normal', stem: 'up', sound: 'tom1' },
  tom2: { label: 'Mid tom', position: 'D5', head: 'normal', stem: 'up', sound: 'tom2' },
  floor: { label: 'Floor tom', position: 'A4', head: 'normal', stem: 'down', sound: 'floor' },
  hatfoot: { label: 'Hi-hat foot', position: 'D4', head: 'x', stem: 'down', sound: 'hatfoot' },
}

const gcd = (a, b) => b ? gcd(b, a % b) : a
const triplet = value => value.endsWith('-triplet')

function expand(steps) {
  const cells = []
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    if (step.tuplet) {
      const { count, inTimeOf, value } = step.tuplet
      if (count !== step.steps.length) throw new Error('Tuplet count must match its steps')
      if (triplet(value)) throw new Error('Use a straight written value in an explicit tuplet')
      cells.push({ ratio: [count, inTimeOf], steps: step.steps.map(stroke => ({ value, ...stroke })) })
    } else if (triplet(step.value)) {
      const group = steps.slice(i, i + 3)
      if (group.length !== 3 || group.some(s => s.value !== step.value))
        throw new Error('Incomplete percussion triplet')
      cells.push({ ratio: [3, 2], steps: group.map(s => ({ ...s, value: s.value.replace('-triplet', '') })) })
      i += 2
    } else cells.push({ steps: [step] })
  }
  return cells.map(cell => ({
    ...cell,
    steps: cell.steps.flatMap(({ double, ...step }) => {
      if (!double) return [step]
      const value = halves[step.value]
      if (!value || step.rest || step.buzz || step.tie) throw new Error('Invalid doubled percussion stroke')
      return [{ ...step, value, double }, { value, hand: step.hand, double }]
    }),
  }))
}

function chooseResolution(lines) {
  let resolution = 840
  for (const cells of lines) {
    for (const { ratio: [count, inTimeOf] = [1, 1], steps } of cells) {
      for (const { value } of steps) {
        const base = 24 * count
        const divisor = base / gcd(base, noteTicks(value, { resolution: 24 }) * inTimeOf)
        resolution *= divisor / gcd(resolution, divisor)
        if (resolution > 1_000_000) throw new Error('Percussion subdivisions require too many ticks per quarter')
      }
    }
  }
  return resolution
}

function voiceEvents(cells, { name: voice, hand: defaultHand }, timing) {
  let onset = 0
  let continuation
  return cells.flatMap(({ ratio, steps }, cell) => steps.map((step, i) => {
    const { value, rest, accent, grace, double, buzz, tie } = step
    if (rest && (step.hand || step.accent !== undefined || grace || double || buzz || tie || continuation))
      throw new Error('Invalid percussion rest or tie')
    const hand = rest ? undefined : step.hand ?? defaultHand
    if (grace && !hand) throw new Error('A percussion grace needs a hand')
    if (continuation && (hand !== continuation.hand || accent || grace || double || buzz))
      throw new Error('A percussion tie must continue the same stroke without another attack')
    const base = noteTicks(value, timing)
    const duration = ratio ? base * ratio[1] / ratio[0] : base
    const event = {
      onset, duration, value, pitches: [], voice,
      ...(rest && { rest }),
      ...(hand && { hand }),
      ...(accent && { accent }),
      ...(double && { double }),
      ...(buzz && { buzz }),
      ...(grace && { graces: graceStrokes(hand, voice, onset, grace) }),
      ...(continuation || tie ? { tie: continuation ? tie ? 'continue' : 'stop' : 'start' } : {}),
      ...(ratio && { ratio, tupletId: cell, ...(i === 0 && { tuplet: 'start' }),
        ...(i === steps.length - 1 && { tuplet: 'stop' }) }),
    }
    onset += duration
    continuation = tie ? event : undefined
    if (tie && cell === cells.length - 1 && i === steps.length - 1) throw new Error('Unfinished percussion tie')
    return event
  }))
}

function barLayout(exercise, total, timing) {
  const regular = barTicks(exercise.meter, timing)
  if (!exercise.bars && total % regular) throw new Error('Percussion must fill whole bars')
  let onset = 0
  let bpm = exercise.bpm
  const layout = (exercise.bars ?? Array.from({ length: total / regular }, () => ({}))).map((bar, i) => {
    const { meter = exercise.meter, groups, tempoRatio } = bar
    if (groups && groups.reduce((sum, size) => sum + size, 0) !== meter[0])
      throw new Error('Beat groups must fill their meter')
    if (tempoRatio) {
      if (!i) throw new Error('The first bar uses the exercise tempo')
      bpm *= tempoRatio[0] / tempoRatio[1]
    }
    const duration = barTicks(meter, timing)
    const measure = { onset, duration, meter, bpm, ...(groups && { groups }), ...(tempoRatio && { tempoRatio }) }
    onset += duration
    return measure
  })
  if (onset !== total) throw new Error('Percussion voices must fill whole bars of the specified passage')
  return layout
}

function placeEvents(lines, bars) {
  return lines.flatMap(events => {
    let group = 0
    return events.map(event => {
      if (event.onset === bars[group].onset + bars[group].duration) group++
      if (event.onset + event.duration > bars[group].onset + bars[group].duration)
        throw new Error('Percussion stroke crosses a barline')
      if (event.ratio && event.tuplet !== 'start' && event.onset === bars[group].onset)
        throw new Error('Percussion tuplet crosses a barline')
      return { ...event, group: group + 1 }
    })
  }).sort((a, b) => a.onset - b.onset)
}

function reverseLine(events, total) {
  let attack
  return mirrorStrokes(events, total).map(event => {
    if (event.tuplet) event.tuplet = event.tuplet === 'start' ? 'stop' : 'start'
    if (event.tie === 'stop') {
      // An ornament belongs to the attack of a sustained sound.
      attack = event
      event.tie = 'start'
    } else if (event.tie === 'start') {
      const { accent, buzz, graces, ...continuation } = event
      if (accent) attack.accent = accent
      if (buzz) attack.buzz = buzz
      if (graces) attack.graces = graces.map(grace => ({ ...grace, onset: attack.onset }))
      return { ...continuation, tie: 'stop' }
    }
    return event
  })
}

export function reversePercussion(score) {
  const total = score.bars.at(-1).onset + score.bars.at(-1).duration
  const bars = score.bars.toReversed().map(({ onset, duration, groups, tempoRatio, ...bar }, i) => {
    const nextRatio = score.bars[score.bars.length - i]?.tempoRatio
    return { onset: total - onset - duration, duration, ...bar,
      ...(groups && { groups: groups.toReversed() }),
      ...(nextRatio && { tempoRatio: nextRatio.toReversed() }) }
  })
  const lines = score.voices.map(name => reverseLine(score.events.filter(e => e.voice === name), total))
  return { ...score, bars, events: placeEvents(lines, bars) }
}

export function generatePercussion(pattern, exercise) {
  const voices = pattern.voices.map(voice => voice.name)
  if (new Set(voices).size !== voices.length) throw new Error('Duplicate voice in percussion pattern')
  const cells = pattern.voices.map(voice => expand(voice.steps))
  const timing = { resolution: chooseResolution(cells) }
  const lines = cells.map((line, i) => voiceEvents(line, pattern.voices[i], timing))
  const length = line => line.at(-1).onset + line.at(-1).duration
  const total = length(lines[0])
  if (!lines.every(line => length(line) === total)) throw new Error('Percussion voices must be the same length')
  if (!lines.some(line => line.some(event => !event.rest))) throw new Error('A percussion pattern requires a stroke')
  const bars = barLayout(exercise, total, timing)
  const score = { patternId: pattern.id, exercise: { ...exercise }, ...timing,
    instrument: 'percussion', voices, bars, events: placeEvents(lines, bars), occurrences: [], focusChords: [] }
  return exercise.reverse ? reversePercussion(score) : score
}

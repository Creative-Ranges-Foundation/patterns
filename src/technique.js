import { parsePitch, transpose } from './music.js'

export const bowed = { violin: [76, 69, 62, 55], viola: [69, 62, 55, 48], cello: [57, 50, 43, 36] }
const opposite = stroke => stroke === 'D' ? 'U' : 'D'

export function bowedVariant(document, instrument) {
  const { pattern, exercise } = document
  if (!Object.hasOwn(bowed, instrument) || !Object.hasOwn(bowed, pattern.instrument))
    throw new Error('A bowed variant requires a bowed instrument')
  if (instrument === pattern.instrument) return document
  if (pattern.instrument !== 'violin') throw new Error('Start with the violin source to change bowed instrument')
  // The cello octave study puts the thumb near the midpoint of the string.
  const octave = instrument === 'cello' && pattern.celloOctave ? 1 : 0
  const shift = { violin: [0, 0], viola: [-4, -7], cello: [-11 + octave * 7, -19 + octave * 12] }[instrument]
  const move = step => {
    if (step.steps) return { ...step, steps: step.steps.map(move) }
    if (!step.tones) return step
    const { celloLeft, ...note } = step
    const fret = Array.isArray(note.fret) ? note.fret.map(fret => fret + 12 * octave) : note.fret + 12 * octave
    return { ...note, fret, ...(instrument === 'cello' && celloLeft != null && { left: celloLeft }) }
  }
  const tonic = transpose(parsePitch(exercise.tonic), ...shift).pitch
  return { ...document, pattern: { ...pattern, instrument, fretTonic: tonic,
    parts: pattern.parts.map(part => ({ ...part, clef: { violin: 'G', viola: 'C', cello: 'F' }[instrument],
      steps: part.steps.map(move) })) }, exercise: { ...exercise, tonic,
      title: exercise.title.replace('on a D major phrase', 'on a ' + tonic.slice(0, -1) + ' major phrase') } }
}

const connection = (a, b) => {
  if (a.string !== b.string || a.midi === b.midi) throw new Error('A fretted slur needs two different pitches on one string')
  return b.midi > a.midi ? 'hammer' : 'pull'
}

export function reverseGestures(events, original) {
  for (const [i, event] of events.entries()) {
    delete event.link
    const incoming = original[original.length - i]?.link
    if (incoming) {
      event.link = incoming === 'slide' ? 'slide' : connection(events[i - 1].pitches[0], event.pitches[0])
    }
    if (event.bend && event.bend.shape !== 'cycle')
      event.bend = { ...event.bend, shape: event.bend.shape === 'bend' ? 'pre-bend' : 'bend' }
  }
}

export function performGestures(events, pattern) {
  const bowing = Object.hasOwn(bowed, pattern.instrument)
  let previous
  let bow = 'U'
  let slurring = false
  let picked = false
  let stroke = 'U'
  let pluck = 'm'
  let position
  for (const [index, event] of events.entries()) {
    const [first, second] = event.pitches
    if (!first) continue
    if (event.position && event.position !== position) {
      position = event.position
      event.text = 'Position ' + position
    }
    if (bowing && second && (event.pitches.length !== 2 || Math.abs(first.string - second.string) !== 1))
      throw new Error('Bowed double stops require adjacent strings')
    if (event.link) {
      if (pattern.instrument !== 'guitar' || event.pitches.length !== 1 || previous?.pitches.length !== 1)
        throw new Error('A fretted slur requires a single-note guitar line')
      const interval = connection(previous.pitches[0], first)
      if (event.link !== 'slide' && event.link !== 'tap' && event.link !== interval)
        throw new Error('Hammer-ons rise and pull-offs fall')
    }
    if (event.bend && (pattern.instrument !== 'guitar' || first.string > 3 || ![3, 4].includes(first.left) ||
        first.fret + event.bend.semitones > 24 || second && second.midi !== first.midi + event.bend.semitones))
      throw new Error('Bends need a supported ring or little finger and a reachable target')
    if (bowing && event.technique !== 'pizzicato') {
      event.sameBow = slurring
      if (!slurring) {
        bow = opposite(bow)
        event.bow = bow
      }
      slurring = event.slur === 'start' || event.slur === 'stop-start' ||
        (slurring && event.slur !== 'stop')
    }
    if (event.link || !pattern.picking) {
      previous = event
      continue
    }
    const mode = pattern.picking
    const delta = first.string - (previous?.pitches[0].string ?? first.string)
    const crossing = delta < 0 ? 'D' : 'U'
    if (mode.startsWith('bass-')) {
      if (mode !== 'bass-rake' || delta <= 0) pluck = pluck === 'i' ? 'm' : 'i'
      first.finger = pluck
    } else if (mode !== 'hybrid' || !first.finger) {
      if (mode === 'down') stroke = 'D'
      else if (mode === 'economy' && !picked) {
        const firstCrossing = events.findIndex(other => other.pitches.length && other.pitches[0].string !== first.string)
        if (firstCrossing < 0) stroke = 'D'
        else {
          const direction = events[firstCrossing].pitches[0].string < first.string ? 'D' : 'U'
          const attacks = events.slice(index, firstCrossing).filter(other => other.pitches.length && !other.link).length
          stroke = attacks % 2 ? direction : opposite(direction)
        }
      } else if (mode === 'economy' && delta) stroke = crossing
      else if (mode === 'inside' || mode === 'outside') {
        if (delta) stroke = mode === 'inside' ? crossing : opposite(crossing)
        else if (!picked) {
          const next = events.slice(index + 1).find(other => other.pitches[0]?.string !== first.string && other.pitches.length)
          const direction = next?.pitches[0].string < first.string ? 'D' : 'U'
          stroke = mode === 'inside' ? opposite(direction) : direction
        } else stroke = opposite(stroke)
      } else stroke = opposite(stroke)
      event.pick = stroke
      picked = true
    }
    previous = event
  }
}

export function gestureLabels(event) {
  const { bend, link, vibrato, portion, pick, bow, technique, articulation } = event
  const bendLabel = bend && {
    cycle: 'Bend ↗↘', bend: 'Bend ↗', release: 'Release ↘', 'pre-bend': 'Pre-bend ↘',
  }[bend.shape] + (bend.semitones === 2 ? ' full' : ' 1/2')
  return [
    pick && (pick === 'D' ? '↓' : '↑'),
    bow && (bow === 'D' ? 'Down bow' : 'Up bow'),
    event.sameBow && 'Same bow',
    link && { hammer: 'H', pull: 'P', tap: 'T', slide: 'sl.' }[link],
    bendLabel, vibrato && `Vib. ×${vibrato}`,
    portion, { pizzicato: 'pizz.', arco: 'arco', sautille: 'sautillé', portato: 'portato' }[technique],
    technique !== 'portato' && articulation && { 'strong-accent': 'martelé', spiccato: 'spiccato', staccato: 'staccato', tenuto: 'tenuto' }[articulation],
    event.text,
  ].filter(Boolean)
}

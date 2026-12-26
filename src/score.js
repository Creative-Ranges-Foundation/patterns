import { brassFingering, concertRange, reverseStudy, winds } from './study.js'
import { degreeOffset, harmony, keyFifths, letters, note, parsePitch, transpose } from './music.js'
import { mergeParts, mirror } from './parts.js'
import { barTicks, noteTicks, ticksPerQuarter } from './timing.js'

import { bowed, performGestures, reverseGestures } from './technique.js'
import { isUnpitched, tunings } from './fretted.js'

const ranges = { bass: [28, 67], piano: [21, 108], guitar: [40, 88], ukulele: [60, 88], banjo: [50, 86], violin: [55, 100], viola: [48, 93], cello: [36, 81] }
const openPitch = (tuning, string) => {
  if (!tuning?.[string - 1]) throw new Error('String is outside the instrument tuning')
  return tuning[string - 1]
}
const pitchClasses = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const gcd = (a, b) => b ? gcd(b, a % b) : a
const durationOf = (step, timing, ratio = [1, 1]) => noteTicks(step.value, timing) * ratio[1] / ratio[0]

function cells(steps) {
  const result = []
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    if (step.tuplet) {
      const { count, inTimeOf, value } = step.tuplet
      if (count !== step.steps.length) throw new Error('Tuplet count must match its steps')
      result.push({ ratio: [count, inTimeOf], steps: step.steps.map(hit => ({ ...hit, group: step.group, value })) })
      continue
    }
    const swing = step.value.startsWith('swing')
    const length = swing ? 2 : step.value.endsWith('triplet') ? 3 : 1
    const group = steps.slice(i, i + length)
    if (length > 1 && (group.length !== length || group.some(hit => hit.group !== step.group) ||
        (swing ? group[1].value !== 'swing-short' || step.value !== 'swing-long'
          : group.some(hit => hit.value !== step.value))))
      throw new Error('Incomplete pitched tuplet')
    result.push({ steps: group })
    i += length - 1
  }
  return result
}

function resolution(lines, pickup) {
  const base = { resolution: 840 }
  let divisor = 1
  for (const { steps, ratio } of [...lines.flat(), { steps: pickup.map(value => ({ value })) }]) {
    for (const step of steps) {
      const multiple = (ratio?.[0] ?? 1) / gcd(ratio?.[0] ?? 1,
        noteTicks(step.value, base) * (ratio?.[1] ?? 1))
      divisor *= multiple / gcd(divisor, multiple)
    }
  }
  if (divisor * 840 > 1_000_000) throw new Error('Score subdivisions require too many ticks per quarter')
  if (divisor === 1 && pickup.every(value => Number.isInteger(noteTicks(value))) && lines.flat().every(({ steps, ratio }) =>
    steps.every(step => Number.isInteger(durationOf(step, {}, ratio)))))
    return {}
  return { resolution: 840 * divisor }
}

function tonicFor(tonic, mode) {
  const root = parsePitch(tonic)
  if (Math.abs(keyFifths(root, mode)) <= 7) return root
  const index = root.midi % 12
  const name = mode === 'minor' && index === 8 ? 'G#' : pitchClasses[index]
  const candidate = parsePitch(name + root.octave)
  return note(letters.indexOf(candidate.step), candidate.octave + (root.midi - candidate.midi) / 12, root.midi)
}

function register(root, pattern, tuning) {
  const hits = pattern.parts.flatMap(part => part.steps.flatMap(step => step.steps ?? [step]))
    .filter(step => !step.rest && !isUnpitched(step.technique))
  const offsets = hits.flatMap(hit => hit.tones.map(degreeOffset))
  if (!offsets.length) {
    if (pattern.parts.some(part => part.steps.some(step => (step.steps ?? [step]).some(hit => isUnpitched(hit.technique)))) && tuning) return root
    throw new Error('A score requires at least one pitch')
  }
  const frets = hits.flatMap(hit => {
    if (hit.string == null && hit.fret == null) {
      if (hit.technique === 'harmonic') throw new Error('Natural harmonic requires a string and fret')
      return []
    }
    const strings = Array.isArray(hit.string) ? hit.string : [hit.string]
    const frets = Array.isArray(hit.fret) ? hit.fret : [hit.fret]
    if (strings.length !== hit.tones.length || frets.length !== hit.tones.length ||
        strings.includes(undefined) || frets.includes(undefined))
      throw new Error('Each fretted tone needs a string and fret')
    return hit.tones.map((tone, i) => ({ offset: degreeOffset(tone)[1], open: openPitch(tuning, strings[i]), harmonic: hit.technique === 'harmonic' }))
  })
  const [low, high] = pattern.range ?? (winds[pattern.instrument] && concertRange(winds[pattern.instrument])) ?? ranges[pattern.instrument] ?? [21, 108]
  const differences = offsets.map(([, semitones]) => semitones)
  const min = Math.ceil((Math.max(low - Math.min(...differences), ...frets.map(fret => fret.open + (fret.harmonic ? 12 : 0) - fret.offset)) - root.midi) / 12)
  const max = Math.floor((Math.min(high - Math.max(...differences), ...frets.map(fret => fret.open + (fret.harmonic ? 12 : 24) - fret.offset)) - root.midi) / 12)
  if (min > max || low > high) throw new RangeError('Score does not fit the declared pitch range')
  // Hold the written octave unless it exceeds the requested range.
  const octave = Math.max(min, Math.min(0, max))
  return transpose(root, octave * 7, octave * 12)
}

function simplePitch(pitch) {
  if (Math.abs(pitch.alter) < 2) return pitch
  const candidate = parsePitch(pitchClasses[pitch.midi % 12] + pitch.octave)
  const shift = pitch.midi - candidate.midi
  return { ...pitch, ...transpose(candidate, shift / 12 * 7, shift) }
}

function simpleStack(pitches) {
  if (pitches.length === 1 || pitches.every(pitch => Math.abs(pitch.alter) < 2))
    return pitches.map(simplePitch)
  // Move a whole voicing to an enharmonic root when that keeps its intervals intact.
  for (const shift of [-1, 1]) {
    try {
      const stack = pitches.map(pitch => ({ ...pitch, ...transpose(pitch, shift, 0) }))
      if (stack.every(pitch => Math.abs(pitch.alter) < 2)) return stack
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
    }
  }
  return pitches.map(simplePitch)
}

function pitchesFor(step, root, source, tuning) {
  if ((step.technique && step.technique !== 'staccato' || step.stroke || step.fingers) && !tuning) throw new Error('Fretted technique requires a fretted instrument')
  if (step.rest || isUnpitched(step.technique)) return []
  if (step.fingers && (step.string == null || step.finger != null || step.fingers.length !== step.tones.length))
    throw new Error('Each picked tone needs one finger')
  const at = (value, i) => Array.isArray(value) ? value[i] : value
  const pitches = step.tones.map((token, i) => {
    const [letter, distance] = degreeOffset(token)
    const pitch = transpose(root, letter, distance)
    const string = at(step.string, i)
    const fret = at(step.fret, i)
    const finger = step.fingers?.[i] ?? step.finger
    const left = at(step.left, i)
    if (left != null && (string == null || (left === 0) !== (fret === 0) || left === 'T' && tuning !== bowed.cello))
      throw new Error('Left-hand fingering must match a stopped or open string')
    if (string == null) return { ...pitch, ...(finger != null && { finger }) }
    const open = openPitch(tuning, string)
    if (step.technique === 'harmonic' && fret !== 12) throw new Error('Natural harmonic requires fret 12')
    if (source.midi + distance !== open + fret) throw new Error('Fret does not sound the written reference tone')
    return { ...pitch, string, fret: pitch.midi - open, ...(left != null && { left }), ...(finger != null && { finger }) }
  })
  if (!step.stroke && new Set(pitches.map(pitch => pitch.midi)).size !== pitches.length) throw new Error('Duplicate pitches in score step')
  if (pitches.some(pitch => pitch.fret < 0 || pitch.fret > 24)) throw new RangeError('Score is outside the fretted position')
  const strings = pitches.filter(pitch => pitch.string).map(pitch => pitch.string)
  if (new Set(strings).size !== strings.length) throw new Error('A step cannot play the same string twice')
  if (step.technique && step.technique !== 'staccato' || step.stroke || step.fingers || step.left != null && !Object.values(bowed).includes(tuning)) {
    const frets = pitches.map(pitch => pitch.fret).filter(fret => fret > 0)
    if (frets.length) {
      const lowest = Math.min(...frets)
      if (Math.max(...frets) - lowest > (lowest < 7 ? 4 : 5)) throw new Error('Fretted grip is too wide')
    }
  }
  return pitches
}

function lineEvents(line, timing, root, source, simple, tuning, instrument, clef) {
  let onset = 0
  let continuation
  let slur = false
  const events = line.flatMap(({ steps, ratio }, id) => steps.map((step, i) => {
    const cue = clef === 'percussion' && step.technique === 'percussion'
    if (clef === 'percussion' && !cue && !step.rest) throw new Error('Percussion staves require unpitched strokes')
    const written = cue ? [] : pitchesFor(step, root, source, tuning)
    const pitches = simple ? simpleStack(written) : written
    if (step.keys) {
      const fingers = step.keys.flatMap(key => key.split('–'))
      if (instrument !== 'piano' || step.keys.length !== pitches.length ||
          new Set(fingers).size !== fingers.length || Math.max(...pitches.map(note => note.midi)) - Math.min(...pitches.map(note => note.midi)) > 12)
        throw new Error('Piano fingering must fit one hand with distinct fingers')
      pitches.forEach((pitch, i) => { pitch.keyFinger = step.keys[i] })
    }
    const wind = winds[instrument]
    if (wind) for (const pitch of pitches) {
      pitch.written = simplePitch(transpose(pitch, ...wind.interval))
      if (step.partial) pitch.brass = brassFingering(instrument, pitch.written.midi, step.partial)
    }
    const { value, group, rest, accent, tie, articulation, text, technique, stroke, link, bend, vibrato, portion, position, dampedString } = step
    const duration = durationOf(step, timing, ratio)
    const identity = pitches.map(p => tuning && p.string ? p.pitch + '@' + p.string : p.pitch).join()
    if (tie && !identity) throw new Error('Only pitched events may be tied')
    if (continuation && (!identity || identity !== continuation || accent || articulation || technique || stroke)) throw new Error('Tied pitches must match without a new attack')
    if (step.slur) {
      if (slur === (step.slur === 'start') || (step.slur === 'stop-start' && !slur))
        throw new Error('Unmatched slur endpoint')
      slur = step.slur !== 'stop'
    }
    const event = { group, onset, duration, value, pitches,
      ...(rest && { rest }), ...(accent && { accent }), ...(step.slur && { slur: step.slur }),
      ...(articulation && { articulation }), ...(text && { text }),
      ...(cue && { percussionCue: 'clap' }),
      ...(technique && { technique }), ...(stroke && { stroke }),
      ...(link && { link }), ...(bend && { bend: { ...bend, targetMidi: pitches[0].midi + bend.semitones } }),
      ...(vibrato && { vibrato }), ...(portion && { portion }), ...(position && { position }),
      ...(dampedString && { dampedString }),
      ...(continuation || tie ? { tie: continuation ? tie ? 'continue' : 'stop' : 'start' } : {}),
      ...(ratio && { ratio, tupletId: id }),
      ...(steps.length > 1 && (i === 0 || i === steps.length - 1) &&
        { tuplet: i === 0 ? 'start' : 'stop' }),
    }
    for (const mark of ['lyric', 'breath', 'glide', 'fermata', 'dynamic', 'hairpin', 'wedgeEnd', 'partial'])
      if (step[mark] !== undefined) event[mark] = step[mark]
    onset += duration
    continuation = tie ? identity : undefined
    return event
  }))
  if (continuation || slur) throw new Error('Unfinished tie or slur')
  let wedge = false
  let melisma = false
  for (const [i, event] of events.entries()) {
    if (event.glide && (event.pitches.length !== 1 || events[i + 1]?.pitches.length !== 1))
      throw new Error('A glide requires two adjacent single notes')
    if (event.lyric && event.pitches.length !== 1) throw new Error('A syllable requires one pitched note')
    const extend = event.lyric?.extend
    if (extend) {
      if (extend === 'start' ? melisma || !event.lyric.text : !melisma)
        throw new Error('Unmatched lyric extender')
      melisma = extend !== 'stop'
    }
    if (event.wedgeEnd) {
      if (!wedge) throw new Error('Unmatched hairpin end')
      wedge = false
    }
    if (event.hairpin) {
      if (wedge) throw new Error('Close the previous hairpin before starting another')
      wedge = true
    }
  }
  if (wedge || melisma) throw new Error('Unfinished hairpin or lyric extender')
  return events
}

const end = event => event.onset + event.duration

function reverseLine(events, total) {
  let attack
  return events.toReversed().map(original => {
    const event = mirror(original, total)
    if (event.tie === 'start') attack = event
    if (event.tie !== 'stop') return event
    const { accent, articulation, technique, stroke, ...continuation } = event
    if (accent) attack.accent = accent
    if (articulation) attack.articulation = articulation
    if (technique) attack.technique = technique
    if (stroke) attack.stroke = stroke
    return continuation
  })
}
function boundaries(events, groups) {
  const starts = events.filter((event, i) => events[i - 1]?.group !== event.group)
  if (starts.length !== groups.length || starts.some((event, i) => event.group !== i + 1))
    throw new Error('Every score part must play its groups in order')
  return [...starts.map(event => event.onset), end(events.at(-1))]
}

export function generateScore(pattern, exercise) {
  const source = parsePitch(pattern.fretTonic ?? exercise.tonic)
  const tonic = tonicFor(exercise.tonic, pattern.mode)
  const tuning = tunings[pattern.instrument] ?? bowed[pattern.instrument]
  const techniques = pattern.picking || pattern.fretTonic && (Object.hasOwn(bowed, pattern.instrument) || pattern.id.startsWith('P18-'))
  if (exercise.reverse && pattern.reverseReason) throw new Error(pattern.reverseReason)
  const root = register(tonic, pattern, tuning)
  const pickup = exercise.pickup ?? []
  const lines = pattern.parts.map(part => cells(part.steps))
  const timing = resolution(lines, pickup)
  const parts = pattern.parts.map(({ name, clef }, i) => ({
    name, clef, events: lineEvents(lines[i], timing, root, source, pattern.spelling === 'simple', tuning, pattern.instrument, clef),
  }))
  if (new Set(parts.map(part => part.name)).size !== parts.length) throw new Error('Duplicate score part name')
  const starts = boundaries(parts[0].events, pattern.groups)
  if (parts.some(part => boundaries(part.events, pattern.groups).join() !== starts.join()))
    throw new Error('Score parts must have the same length and group boundaries')
  const total = starts.at(-1)
  const bar = barTicks(exercise.meter, timing)
  const opening = pickup.reduce((sum, value) => sum + noteTicks(value, timing), 0)
  if (opening >= bar || opening > total || (total - opening) % bar)
    throw new Error('Score must fill whole bars after the pickup')
  const measures = [
    ...(opening ? [{ onset: 0, duration: opening, implicit: true }] : []),
    ...Array.from({ length: (total - opening) / bar }, (_, i) => ({ onset: opening + i * bar, duration: bar })),
  ]
  for (const part of parts) {
    let i = 0
    for (const event of part.events) {
      if (event.onset === end(measures[i])) i++
      if (end(event) > end(measures[i]) ||
        (event.onset === measures[i].onset && event.tupletId !== undefined && event.tuplet !== 'start') ||
        (event.onset === measures[i].onset && event.value.includes('triplet') && event.tuplet !== 'start') ||
        (event.onset === measures[i].onset && event.value === 'swing-short'))
        throw new Error('Score note or tuplet crosses a barline')
    }
  }
  const spell = pattern.spelling === 'simple' ? simplePitch : pitch => pitch
  const degree = token => spell(transpose(root, ...degreeOffset(token)))
  let groups = pattern.groups.map(({ label, chord }, i) => {
    const group = { group: i + 1, onset: starts[i], duration: starts[i + 1] - starts[i], label }
    if (!chord) return group
    let chordRoot = degree(chord.root)
    if (pattern.spelling === 'simple') {
      // Keep the label consistent with a root respelled along with its voicing.
      const first = parts[0].events.find(event => event.onset === group.onset)
      const spelled = first?.pitches.find(pitch => (chordRoot.midi - pitch.midi) % 12 === 0)
      if (spelled) {
        const shift = chordRoot.midi - spelled.midi
        chordRoot = transpose(spelled, shift / 12 * 7, shift)
      }
    }
    return { ...group, harmony: harmony(chordRoot, chord.quality, chord.bass && degree(chord.bass)) }
  })
  if (exercise.reverse) {
    groups = groups.toReversed().map(group => ({ ...group, onset: total - end(group) }))
    measures.reverse()
    for (const measure of measures) measure.onset = total - end(measure)
    for (const part of parts) {
      const original = part.events
      part.events = reverseLine(original, total)
      if (pattern.id.startsWith('P19-') || pattern.id.startsWith('P20-'))
        reverseStudy(part.events, original)
      if (techniques) reverseGestures(part.events, original)
    }
  }
  if (techniques) for (const part of parts) performGestures(part.events, pattern)
  const wind = winds[pattern.instrument]
  const signature = wind ? tonicFor(transpose(tonic, ...wind.interval).pitch, pattern.mode) : tonic
  return { patternId: pattern.id, exercise: { ...exercise }, ...timing, ticksPerQuarter: ticksPerQuarter(timing),
    bar, mode: pattern.mode, measures, groups, fifths: keyFifths(signature, pattern.mode), root,
    instrument: pattern.instrument ?? 'pitched', parts, events: mergeParts(parts, groups, total),
    occurrences: groups.filter(group => group.harmony).map(({ group, harmony, onset, duration }) =>
      ({ degree: group, chord: harmony.symbol, onset, duration })),
    focusChords: groups.length === 1 && groups[0].harmony ? [groups[0].harmony.symbol] : [],
  }
}

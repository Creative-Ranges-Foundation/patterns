import assert from 'node:assert/strict'
import { ticksPerQuarter } from '../src/timing.js'

const swap = (token) => token.replace(/[RLrl]/g, (hand) => ({ R: 'L', L: 'R', r: 'l', l: 'r' })[hand])

export function checkStrokeReference(score, reference) {
  const { exercise, events, patternId } = score
  assert.equal(ticksPerQuarter(score), 840, patternId)
  const figure = reference.strokes.map((pulse) => {
    const [onset, duration, sticking] = pulse.split(':')
    return { onset: Number(onset), duration: Number(duration), sticking }
  })
  const length = figure.at(-1).onset + figure.at(-1).duration
  const total = length * exercise.repeats
  assert.ok([2, 4].includes(total / score.bar), patternId)
  const expected = Array.from({ length: exercise.repeats }, (_, i) => figure.map((pulse) => {
    const onset = i * length + pulse.onset
    return {
      ...pulse,
      group: i + 1,
      onset: exercise.reverse ? total - onset - pulse.duration : onset,
      sticking: reference.alternate && i % 2 ? swap(pulse.sticking) : pulse.sticking,
    }
  })).flat().sort((a, b) => a.onset - b.onset)
  const actual = events.map(({ group, onset, duration, rest, hand, graces, accent, buzz, voice, pitches }) => {
    assert.deepEqual(pitches, [], patternId)
    if (!rest) assert.equal(voice, 'snare', patternId)
    for (const grace of graces ?? [])
      assert.deepEqual([grace.onset, grace.duration, grace.voice], [onset, 0, voice], patternId)
    const graceHands = (graces ?? []).map((stroke) => stroke.hand.toLowerCase()).join('')
    const sticking = rest ? '-' : (accent ? '>' : '') + graceHands + hand + (buzz ? 'z' : '')
    return { group, onset, duration, sticking }
  })
  assert.deepEqual(actual, expected, patternId)
}

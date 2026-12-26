import assert from 'node:assert/strict'
import { ticksPerQuarter } from '../src/timing.js'

function attacks(events) {
  const entries = []
  for (const event of events) {
    if (event.rest) continue
    if (event.tie === 'stop' || event.tie === 'continue') {
      entries.at(-1).duration += event.duration
      continue
    }
    entries.push({ ...event })
  }
  return entries
}

export function checkVoiceReference(score, reference, reverse) {
  const resolution = ticksPerQuarter(score)
  const total = score.bars.at(-1).onset + score.bars.at(-1).duration
  assert.deepEqual(score.voices, reference.voices.map(v => v.name), score.patternId)
  for (const { name, bars } of reference.voices) {
    const events = score.events.filter(event => event.voice === name)
    const marks = event => (event.hand ?? '') + (event.accent ? '>' : '')
    const timings = attacks(events)
    assert.equal(score.bars.length, bars.length)
    if (score.exercise.reverse) {
      const forward = reverse.events.filter(event => event.voice === name)
      assert.deepEqual(timings.map(e => [e.onset, e.duration, marks(e)]),
        attacks(forward).toReversed().map(e => [total - e.onset - e.duration, e.duration, marks(e)]),
        score.patternId + ' ' + name + ' reverse attacks')
      assert.deepEqual(events.map(e => [e.onset, e.duration, e.hand, !!e.rest]),
        forward.toReversed().map(e => [total - e.onset - e.duration, e.duration, e.hand, !!e.rest]),
        score.patternId + ' ' + name + ' reverse written strokes')
      continue
    }
    for (const [i, bar] of bars.entries()) {
      const tokens = bar ? bar.split(' ') : []
      const played = timings.filter(event => event.group === i + 1)
      assert.equal(played.length, tokens.length, score.patternId + ' ' + name + ' bar ' + (i + 1))
      for (const [j, token] of tokens.entries()) {
        const [, onset, hand, accent, duration] = /^(\d+)([RL]?)(>?)(?:~(\d+))?$/.exec(token)
        const event = played[j]
        assert.equal((event.onset - score.bars[i].onset) * 840, Number(onset) * resolution, score.patternId)
        assert.equal(marks(event), hand + accent, score.patternId)
        if (duration) assert.equal(event.duration * 840, Number(duration) * resolution, score.patternId)
      }
    }
  }
}

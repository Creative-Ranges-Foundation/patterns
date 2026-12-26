import assert from 'node:assert/strict'

const cell = ({ duration, pitches, stroke, mute, accent, technique }) => {
  const names = pitches.map((n) =>
    n.pitch + (n.string ? '@' + n.string + '/' + n.fret + (n.finger ? '/' + n.finger : '') : ''),
  )
  return duration + ':' + (names.join('+') || '-') + (stroke ? ':' + stroke + (mute ? 'x' : '') : '') +
    (accent ? '>' : '') + (technique ? '~' + technique : '')
}

export function checkPartReference(score, reference, pendulum) {
  const reverse = score.exercise.reverse
  assert.deepEqual(score.occurrences.map((o) => o.chord),
    reverse ? [...reference.chords].reverse() : reference.chords)
  assert.deepEqual(score.parts.map((p) => p.name), reference.parts.map((p) => p.name))
  for (const [i, part] of score.parts.entries()) {
    const bars = [...reference.parts[i].bars]
    if (reverse) bars.reverse()
    let onset = 0
    for (const [b, bar] of bars.entries()) {
      const expected = reverse ? [...bar].reverse() : bar
      const group = reverse ? bars.length - b : b + 1
      if (reverse && pendulum)
        for (const [j, token] of expected.entries())
          expected[j] = token.replace(/:([DU])(?=x?>?$)/, (_, s) => s === 'D' ? ':U' : ':D')
      const measure = score.measures?.[b]
      const events = measure ? part.events.filter(event => event.onset >= onset && event.onset < onset + measure.duration)
        : part.events.filter((event) => event.group === group)
      assert.deepEqual(events.map(cell), expected, score.patternId + ' ' + part.name + ' bar ' + (b + 1))
      for (const [j, token] of expected.entries()) {
        assert.equal(events[j].onset, onset)
        onset += Number(token.split(':')[0])
      }
      assert.equal(onset, measure ? measure.onset + measure.duration : (b + 1) * score.bar)
    }
  }
}

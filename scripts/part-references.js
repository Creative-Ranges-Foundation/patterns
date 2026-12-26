import assert from 'node:assert/strict'

const cell = ({ duration, pitches, stroke, mute, accent, technique }) => {
  const names = pitches.map((n) =>
    n.pitch + (n.string ? '@' + n.string + '/' + n.fret + (n.left != null ? '/' + n.left : n.finger ? '/' + n.finger : '') : ''),
  )
  return duration + ':' + (names.join('+') || '-') + (stroke ? ':' + stroke + (mute ? 'x' : '') : '') +
    (accent ? '>' : '') + (technique ? '~' + technique : '')
}

function tiedBars(written, reverse) {
  const ends = written.flat().map(token => token.endsWith('='))
  const tokens = written.flat().map(token => token.replace(/=$/, ''))
  const ties = ends.map((toNext, i) => ends[i - 1] ? toNext ? 'continue' : 'stop' : toNext ? 'start' : undefined)
  if (reverse) {
    for (const [i, tie] of ties.entries()) {
      if (tie !== 'start') continue
      const end = ties.indexOf('stop', i + 1)
      const mark = tokens[i].match(/(:[DU]x?)?(>)?(~[a-z-]+)?$/)?.[0]
      if (!mark) continue
      tokens[i] = tokens[i].slice(0, -mark.length)
      tokens[end] += mark
    }
    tokens.reverse()
    ties.reverse()
  }
  let index = 0
  const lengths = written.map(bar => bar.length)
  return (reverse ? lengths.reverse() : lengths).map(length => Array.from({ length }, () => {
    const token = tokens[index]
    const tie = ties[index++]
    return { token, tie: reverse ? { start: 'stop', stop: 'start', continue: 'continue' }[tie] : tie }
  }))
}

export function checkPartReference(score, reference, pendulum) {
  const reverse = score.exercise.reverse
  assert.deepEqual(score.occurrences.map((o) => o.chord),
    reverse ? [...reference.chords].reverse() : reference.chords)
  assert.deepEqual(score.parts.map((p) => p.name), reference.parts.map((p) => p.name))
  for (const [i, part] of score.parts.entries()) {
    const written = reference.parts[i].bars
    const markedTies = written.some(bar => bar.some(token => token.endsWith('=')))
    const withTies = markedTies && tiedBars(written, reverse)
    const bars = reverse ? written.toReversed() : written
    let onset = 0
    for (const [b, bar] of bars.entries()) {
      const expected = withTies ? withTies[b].map(event => event.token) : reverse ? bar.toReversed() : bar
      const group = reverse ? bars.length - b : b + 1
      if (reverse && pendulum)
        for (const [j, token] of expected.entries())
          expected[j] = token.replace(/:([DU])(?=x?>?$)/, (_, s) => s === 'D' ? ':U' : ':D')
      const measure = score.measures?.[b]
      const events = measure ? part.events.filter(event => event.onset >= onset && event.onset < onset + measure.duration)
        : part.events.filter((event) => event.group === group)
      if (withTies) assert.deepEqual(events.map(event => event.tie), withTies[b].map(event => event.tie), score.patternId)
      assert.deepEqual(events.map(cell), expected, score.patternId + ' ' + part.name + ' bar ' + (b + 1))
      for (const [j, token] of expected.entries()) {
        assert.equal(events[j].onset, onset)
        onset += Number(token.split(':')[0])
      }
      assert.equal(onset, measure ? measure.onset + measure.duration : (b + 1) * score.bar)
    }
  }
}

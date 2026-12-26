// Durations in twelfths of a quarter. A swing pair spans one beat.
const values = {
  whole: 48,
  half: 24,
  quarter: 12,
  eighth: 6,
  '16th': 3,
  'dotted-eighth': 9,
  'dotted-quarter': 18,
  'dotted-half': 36,
  'quarter-triplet': 8,
  '16th-triplet': 2,
  'swing-long': 8,
  'swing-short': 4,
}

export function timedCell(steps, reverse) {
  const cell = steps.map((step, i) => {
    const previous = steps[i - 1]?.tie
    if (
      (step.accent && step.tie) ||
      (step.rest && (step.tie || previous || step.accent)) ||
      (step.tie && !steps[i + 1]) ||
      (previous && (step.accent || step.tie))
    )
      throw new Error('Invalid tie or accent in rhythm')
    return {
      value: step.value,
      duration: values[step.value],
      ...(step.rest && { rest: true }),
      ...(step.accent && { accent: true }),
      ...(step.tie && { tie: 'start' }),
      ...(previous && { tie: 'stop' }),
    }
  })
  if (reverse) {
    cell.reverse()
    for (const event of cell) if (event.tie) event.tie = event.tie === 'start' ? 'stop' : 'start'
  }
  for (let i = 0; i < cell.length;) {
    const value = cell[i].value
    const swing = value.startsWith('swing')
    if (!swing && !value.endsWith('triplet')) {
      i++
      continue
    }
    const group = cell.slice(i, i + (swing ? 2 : 3))
    if (
      swing
        ? group
            .map((e) => e.value)
            .sort()
            .join() !== 'swing-long,swing-short'
        : group.length !== 3 || group.some((e) => e.value !== value)
    )
      throw new Error('Incomplete tuplet')
    group[0].tuplet = 'start'
    group.at(-1).tuplet = 'stop'
    i += group.length
  }
  return cell
}

export function timedEvents(cell, attacks) {
  const hits = cell.filter((e) => !e.rest && e.tie !== 'stop').length
  if (!hits || attacks.length % hits) throw new Error('Rhythm hit count must divide each group')
  const events = []
  let index = 0
  while (index < attacks.length) {
    for (const step of cell) {
      const pitches = step.rest ? [] : step.tie === 'stop' ? attacks[index - 1] : attacks[index++]
      events.push({ ...step, pitches })
    }
  }
  return events
}

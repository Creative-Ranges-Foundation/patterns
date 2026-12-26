export const ticksPerQuarter = ({ resolution } = {}) => resolution ?? 12

export function barTicks([beats, unit], score) {
  return beats * 4 * ticksPerQuarter(score) / unit
}

const quarters = {
  whole: 4, half: 2, 'dotted-half': 3, quarter: 1, 'dotted-quarter': 3 / 2,
  eighth: 1 / 2, 'dotted-eighth': 3 / 4, '16th': 1 / 4, '32nd': 1 / 8,
  'quarter-triplet': 2 / 3, 'eighth-triplet': 1 / 3, '16th-triplet': 1 / 6,
  'swing-long': 2 / 3, 'swing-short': 1 / 3,
}

export const noteTicks = (value, score) => quarters[value] * ticksPerQuarter(score)

export function beatStarts({ meter: [beats, unit], groups }, score) {
  const divisions = 4 * ticksPerQuarter(score) / unit
  const compound = unit === 8 && beats >= 6 && beats % 3 === 0 ? 3 : 1
  let tick = 0
  return (groups ?? Array(beats / compound).fill(compound)).map(size => {
    const start = tick
    tick += size * divisions
    return start
  })
}

export function timeAtTick(score, tick) {
  if (!score.bars) return tick * 60 / (ticksPerQuarter(score) * score.exercise.bpm)
  return score.bars.reduce((seconds, bar) =>
    seconds + Math.max(0, Math.min(bar.duration, tick - bar.onset)) * 60 / (ticksPerQuarter(score) * bar.bpm), 0)
}

export function tickAtTime(score, seconds) {
  for (const bar of score.bars) {
    const rate = ticksPerQuarter(score) * bar.bpm / 60
    const length = bar.duration / rate
    if (seconds <= length) return bar.onset + Math.max(0, seconds) * rate
    seconds -= length
  }
  const last = score.bars.at(-1)
  return last.onset + last.duration
}

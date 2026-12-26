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

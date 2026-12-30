import React, { useMemo } from 'react'
import { shape } from './shape.js'

// The pattern drawn as sound: time runs across, pitch runs up.
export function Shape({ score, position }) {
  const marks = useMemo(() => shape(score), [score])
  const now = position?.tick ?? score.events[position?.event]?.onset ?? -1
  return (
    <svg className="shape" aria-hidden="true">
      {marks.map(({ onset, duration, x, width, y }, i) => (
        <rect key={i} className={onset <= now && now < onset + duration ? 'shape-now' : undefined}
          x={x * 100 + '%'} y={y * 86 + '%'} width={Math.max(0.8, width * 100 - 0.6) + '%'} height="12%" rx="5" />
      ))}
    </svg>
  )
}

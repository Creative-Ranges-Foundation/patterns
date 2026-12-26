import React, { useEffect, useRef } from 'react'
import { ticksPerQuarter } from '../src/timing.js'
import './sticking-guide.css'

const hands = { R: 'Right hand', L: 'Left hand' }

export function StickingGuide({ score, position }) {
  const scroll = useRef(null)
  const { bar, exercise, events } = score
  const [beats, unit] = exercise.meter
  const beat = ticksPerQuarter(score) * (unit === 8 && beats % 3 === 0 ? 1.5 : 4 / unit)
  const beatCount = bar / beat
  const last = events.at(-1)
  const count = (last.onset + last.duration) / bar
  useEffect(() => {
    const panel = scroll.current
    const current = panel.querySelector('[aria-current=step]')
    if (!current) return
    const { left, right } = current.getBoundingClientRect()
    const bounds = panel.getBoundingClientRect()
    if (left < bounds.left || right > bounds.right) panel.scrollLeft += left - bounds.left - 50
  }, [position?.event, position?.grace])
  return (
    <div className="sticking-guide">
      <p>Small letters mark graces. Underlined strokes form doubles. <b>&gt;</b> marks an accent and <b>z</b> a buzz.</p>
      <div ref={scroll} className="sticking-guide__scroll" tabIndex={0} role="region" aria-label="Sticking by bar">
        <div className="sticking-guide__bars">
          {Array.from({ length: count }, (_, measure) => {
            const start = measure * bar
            const first = events.findIndex(e => e.onset >= start)
            const end = events.findIndex(e => e.onset >= start + bar)
            const pulses = events.slice(first, end === -1 ? events.length : end)
            const markers = Object.keys(hands).map((hand) => pulses.flatMap((event, i) => {
              const main = event.onset - start
              const previous = pulses[i - 1]
              const space = previous ? event.onset - previous.onset : beat / 2
              const gap = Math.min(beat / 10, space / 2)
              const graces = (event.graces ?? []).map((g, j, list) =>
                ({ ...g, when: main - gap * (list.length - j), grace: j }))
              return [
                ...graces,
                { ...event, when: main },
              ].filter(stroke => stroke.hand === hand).map((stroke) => {
                const isGrace = stroke.grace !== undefined
                const marking = isGrace ? ' grace stroke' : stroke.accent ? ' accented stroke' : ' stroke'
                const selected = position?.event === first + i && position?.grace === stroke.grace
                return (
                  <span key={i + ':' + (stroke.grace ?? 'main')}
                    className={'sticking-guide__stroke' + (isGrace ? ' sticking-guide__stroke--grace' : stroke.double ? ' sticking-guide__stroke--double' : '')}
                    aria-current={selected ? 'step' : undefined}
                    role="img" aria-label={hands[hand] + marking + (stroke.double ? ', double' : '') + (stroke.buzz ? ', buzz' : '')}
                    style={{ left: (100 * stroke.when / bar) + '%' }}>
                    {stroke.accent && <b aria-hidden="true">&gt;</b>}
                    {isGrace ? hand.toLowerCase() : hand}{stroke.buzz ? 'z' : ''}
                  </span>
                )
              })
            }))
            return (
              <section className="sticking-guide__bar" key={measure} aria-label={'Bar ' + (measure + 1)}
                style={{ '--sticking-width': (beatCount * 8) + 'rem', '--sticking-beat': (100 / beatCount) + '%' }}>
                <h3>Bar {measure + 1}</h3>
                <div className="sticking-guide__row">
                  <span>Beat</span>
                  <div className="sticking-guide__grid">
                    {Array.from({ length: beatCount }, (_, i) =>
                      <span className="sticking-guide__beat" key={i} style={{ left: (100 * i / beatCount) + '%' }}>{i + 1}</span>)}
                  </div>
                </div>
                {Object.values(hands).map((label, i) => (
                  <div className="sticking-guide__row" key={label}>
                    <span>{label}</span>
                    <div className="sticking-guide__grid">{markers[i]}</div>
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

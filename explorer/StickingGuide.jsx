import React, { useEffect, useRef } from 'react'
import { beatStarts, ticksPerQuarter } from '../src/timing.js'
import { percussionVoices } from '../src/voices.js'
import './sticking-guide.css'

const hands = { R: 'Right hand', L: 'Left hand' }

export function StickingGuide({ score, position }) {
  const scroll = useRef(null)
  const { bar, exercise, events, voices } = score
  const [beats, unit] = exercise.meter
  const beat = ticksPerQuarter(score) * (unit === 8 && beats % 3 === 0 ? 1.5 : 4 / unit)
  const last = events.at(-1)
  const labels = voices ? Object.fromEntries(voices.map(name => [name, percussionVoices[name].label])) : hands
  const measures = score.bars ?? Array.from({ length: (last.onset + last.duration) / bar }, (_, i) => ({
    onset: i * bar, duration: bar, meter: exercise.meter,
  }))
  useEffect(() => {
    const panel = scroll.current
    const current = panel.querySelector('[aria-current=step], .sticking-guide__playhead')
    if (!current) return
    const { left, right } = current.getBoundingClientRect()
    const bounds = panel.getBoundingClientRect()
    if (left < bounds.left || right > bounds.right) panel.scrollLeft += left - bounds.left - 50
  }, [position?.event, position?.grace, position?.tick])
  return (
    <div className="sticking-guide">
      {!voices && <p>Small letters mark graces. Underlined strokes form doubles. <b>&gt;</b> marks an accent and <b>z</b> a buzz.</p>}
      <div ref={scroll} className="sticking-guide__scroll" tabIndex={0} role="region"
        aria-label={voices ? 'Percussion voices by bar' : 'Sticking by bar'}>
        <div className="sticking-guide__bars">
          {measures.map((measure, i) => {
            const { onset: start, duration } = measure
            const beatLines = voices ? beatStarts(measure, score)
              : Array.from({ length: duration / beat }, (_, beatNumber) => beatNumber * beat)
            const percentage = tick => (100 * tick / duration) + '%'
            const cursor = position?.group === i + 1 && voices ? percentage(position.tick - start) : null
            const rows = Object.entries(labels).map(([key, label]) => {
              const pulses = events.map((event, index) => ({ event, index })).filter(({ event }) =>
                event.onset >= start && event.onset < start + duration && (!voices || event.voice === key))
              const strokes = pulses.flatMap(({ event, index }, j) => {
                const main = event.onset - start
                const before = pulses[j - 1]?.event
                const space = before ? event.onset - before.onset : beat / 2
                const gap = Math.min(beat / 10, space / 2)
                const graces = (event.graces ?? []).map((g, k, list) =>
                  ({ ...g, when: main - gap * (list.length - k), grace: k }))
                return [...graces, { ...event, when: main }].filter(stroke =>
                  !stroke.rest && (voices || stroke.hand === key)).map(stroke => {
                  const isGrace = stroke.grace !== undefined
                  const marking = isGrace ? ' grace stroke' : stroke.accent ? ' accented stroke' : ' stroke'
                  const active = voices ? position?.markers?.[key] : position
                  const selected = active?.event === index && active?.grace === stroke.grace
                  return (
                    <span key={index + ':' + (stroke.grace ?? 'main')}
                      className={'sticking-guide__stroke' + (isGrace ? ' sticking-guide__stroke--grace' : stroke.double ? ' sticking-guide__stroke--double' : '')}
                      aria-current={selected ? 'step' : undefined}
                      role="img" aria-label={label + (voices && stroke.hand ? ', ' + hands[stroke.hand].toLowerCase() : '') + marking +
                        (stroke.double ? ', double' : '') + (stroke.buzz ? ', buzz' : '')}
                      style={{ left: percentage(stroke.when) }}>
                      {stroke.accent && <b aria-hidden="true">&gt;</b>}
                      {isGrace ? stroke.hand.toLowerCase() : stroke.hand ?? '●'}{stroke.buzz ? 'z' : ''}
                    </span>
                  )
                })
              })
              return (
                <div className="sticking-guide__row" key={key}>
                  <span>{label}</span>
                  <div className={'sticking-guide__grid' + (voices ? ' sticking-guide__grid--voices' : '')}>
                    {voices && beatLines.map(line => <i className="sticking-guide__division" aria-hidden="true" key={line}
                      style={{ left: percentage(line) }} />)}
                    {cursor && <i className="sticking-guide__playhead" aria-hidden="true" style={{ left: cursor }} />}
                    {strokes}
                  </div>
                </div>
              )
            })
            return (
              <section className="sticking-guide__bar" key={i} aria-label={'Bar ' + (i + 1)}
                style={{ '--sticking-width': (beatLines.length * (voices ? 9 : 8)) + 'rem',
                  '--sticking-beat': (100 / beatLines.length) + '%' }}>
                <h3>Bar {i + 1}{voices && <small> {measure.meter.join('/')}
                  {(!i || measure.tempoRatio) ? ' · ♩ ' + Number(measure.bpm.toFixed(2)) : ''}</small>}</h3>
                <div className="sticking-guide__row">
                  <span>Beat</span>
                  <div className={'sticking-guide__grid' + (voices ? ' sticking-guide__grid--voices' : '')}>
                    {beatLines.map((line, j) =>
                      <span className="sticking-guide__beat" key={line} style={{ left: percentage(line) }}>{j + 1}</span>)}
                  </div>
                </div>
                {rows}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

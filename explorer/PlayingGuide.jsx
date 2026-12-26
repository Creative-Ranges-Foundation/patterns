import { ticksPerQuarter } from '../src/timing.js'
import React, { useEffect, useRef } from 'react'
import { pretty } from './model.js'
import './playing-guide.css'

const strokeText = { D: '↓', U: '↑' }
const strokeLabel = { D: 'Downstroke', U: 'Upstroke' }
const strings = [6, 5, 4, 3, 2, 1]
const tuning = ['E', 'A', 'D', 'G', 'B', 'E']
const displayName = (name) => name[0].toUpperCase() + name.slice(1)

function stroke(event) {
  const action = event.stroke ? strokeText[event.stroke] + (event.mute ? 'X' : '') : event.rest ? '–' : '●'
  return (event.accent ? '>' : '') + action
}

export function activeHarmony(score, group) {
  return score.groups?.find(entry => entry.group === group)?.harmony ??
    score.groups?.filter(entry => entry.group < group && entry.harmony)
      .sort((a, b) => b.group - a.group)[0]?.harmony
}

export function groupSummary(score, group) {
  const [part] = score.parts
  const events = part.events.filter((event) => event.group === group)
  if (part.name === 'strum') return events.map(stroke).join(' ')
  if (score.instrument === 'guitar') {
    return score.parts.map((line) => {
      const picks = line.events.filter((event) => event.group === group && event.pitches.length)
        .map((event) => event.pitches.map((pitch) => score.measures ? pitch.string + '/' + pitch.fret : pitch.finger).join('+'))
      return picks.slice(0, 8).join(' ') + (picks.length > 8 ? ' …' : '')
    }).join(' · ')
  }
  if (score.instrument === 'piano') {
    return score.parts.map((line) => {
      const attack = line.events.find((event) => event.group === group && event.pitches.length)
      return attack?.pitches.map((pitch) => pretty(pitch.name)).join('–')
    }).filter(Boolean).join(' · ')
  }
  return events.slice(0, 4).map((event) => event.pitches.map((n) => pretty(n.name)).join('+') || '–')
    .join(' ') + (events.length > 4 ? ' …' : '')
}

function ChordShape({ shape }) {
  const fretted = shape.strings.filter((n) => n.fret).map((n) => n.fret)
  const first = Math.min(...fretted) <= 3 ? 1 : Math.min(...fretted)
  const rows = Math.max(3, Math.max(...fretted, first) - first + 1)
  const labels = strings.map((string, i) => {
    const fret = shape.strings.find((n) => n.string === string)?.fret
    return { label: tuning[i], fret }
  })
  return (
    <figure className="chord-shape" aria-label={labels.map(({ label, fret }, i) =>
      'String ' + strings[i] + ' (' + label + '), ' + (fret == null ? 'omitted' : fret ? 'fret ' + fret : 'open'),
    ).join('; ')}>
      <div className="chord-shape__diagram" aria-hidden="true">
        <span />
        {labels.map(({ fret }, i) => <span key={i}>{fret == null ? '×' : fret === 0 ? '○' : ''}</span>)}
        {Array.from({ length: rows }, (_, i) =>
          <React.Fragment key={i}>
            <span className="chord-shape__fret">{first + i}</span>
            {labels.map(({ fret }, j) =>
              <span key={j} className="chord-shape__string">{fret === first + i ? '●' : ''}</span>,
            )}
          </React.Fragment>,
        )}
      </div>
      <figcaption>
        Bass {shape.bass.string}/{shape.bass.fret} · Alt {shape.alt.string}/{shape.alt.fret}
      </figcaption>
    </figure>
  )
}

export function PlayingGuide({ score, position }) {
  const { parts, bar, exercise } = score
  const measures = score.measures?.map((measure, i) => ({
    ...measure, degree: i + 1,
    chord: activeHarmony(score, parts[0].events.find(event => event.onset === measure.onset)?.group)?.symbol,
  })) ?? score.occurrences
  const measureEvents = (part, measure) => part.events.filter(event => score.measures
    ? event.onset >= measure.onset && event.onset < measure.onset + measure.duration
    : event.group === measure.degree)
  const picker = score.instrument === 'guitar' && parts[0].name !== 'strum'
  const strummer = score.instrument === 'guitar' && !picker
  const rows = picker ? [...strings].reverse().map((string) => [string, 'String ' + string])
    : parts.map((part) => [part.name, displayName(part.name)])
  const tick = position ? score.events[position.event].onset : -1
  const guide = useRef(null)
  useEffect(() => {
    if (tick < 0) return
    const panel = guide.current
    const cell = panel.querySelector('[aria-current="step"]')
    if (!cell) return
    const bounds = panel.getBoundingClientRect()
    const step = cell.getBoundingClientRect()
    if (step.left < bounds.left) panel.scrollLeft += step.left - bounds.left - 8
    if (step.right > bounds.right) panel.scrollLeft += step.right - bounds.right + 8
  }, [tick])
  const beat = 4 * ticksPerQuarter(score) / exercise.meter[1]
  const count = Array.from({ length: exercise.meter[0] }, (_, i) => i + 1)
  const density = Math.max(...parts.flatMap(part => measures.map(measure => measureEvents(part, measure).length)))
  const gcd = (a, b) => b ? gcd(b, a % b) : a
  const columnUnit = score.measures ? parts.flatMap(part => part.events)
    .reduce((unit, event) => gcd(unit, gcd(event.onset, event.duration)), beat) : 1
  const minBar = Math.max(strummer || picker ? 164 : 208, 54 + density * (strummer || picker ? 24 : 38))
  return (
    <div className="playing-guide">
      {strummer && <p>↓ Down · ↑ Up · &gt; Accent · X Muted · ● Bass</p>}
      {picker && <p>{score.measures ? 'Numbers show the fret on each string.' : 'p Thumb · i Index · m Middle · a Ring'}</p>}
      <div className="playing-guide__scroll" ref={guide} tabIndex={0} aria-label="Playing guide, scroll across measures">
        <div className="playing-guide__bars">
          {measures.map((measure, i) => {
            const { degree, chord, shape, onset, duration = bar } = measure
            const label = 'Measure ' + (i + 1)
            return (
            <section key={degree} className="playing-guide__bar"
              aria-label={label + (chord ? ', ' + pretty(chord) : '')}
              style={{ '--guide-ticks': duration / columnUnit, '--guide-min': minBar + 'px' }}>
              <h3>{chord ? pretty(chord) : label}</h3>
              {shape && <ChordShape shape={shape} />}
              <div className="playing-guide__row playing-guide__count">
                <span>Beat</span>
                <div className="playing-guide__grid">
                  {count.slice(0, Math.ceil(duration / beat)).map(n => <span key={n}
                    style={{ gridColumn: 'span ' + Math.min(beat, duration - (n - 1) * beat) / columnUnit }}>{n}</span>)}
                </div>
              </div>
              {rows.map(([key, label]) => {
                const events = (picker ? parts : parts.filter((p) => p.name === key))
                  .flatMap(part => measureEvents(part, measure))
                return (
                  <div className="playing-guide__row" key={key}>
                    <span>{label}</span>
                    <div className="playing-guide__grid"
                      style={{ '--guide-beat': (100 / count.length) + '%' }}>
                      {events.map((event, j) => {
                        const content = picker ? event.pitches.filter((n) => n.string === key)
                          .map(p => score.measures ? String(p.fret) : p.finger).join('')
                          : strummer ? stroke(event) : event.pitches.map((p) => pretty(p.pitch)).join(' · ') || '–'
                        if (!content) return null
                        const active = event.onset <= tick && tick < event.onset + event.duration
                        const label = strummer && event.stroke
                          ? [strokeLabel[event.stroke], event.mute && 'muted', event.accent && 'accented']
                            .filter(Boolean).join(', ')
                          : content
                        return <span className="playing-guide__step" key={j}
                          style={{ gridColumn: ((event.onset - onset) / columnUnit + 1) + ' / span ' + event.duration / columnUnit }}
                          aria-label={label} aria-current={active ? 'step' : undefined}>{content}</span>
                      })}
                    </div>
                  </div>
                )
              })}
            </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

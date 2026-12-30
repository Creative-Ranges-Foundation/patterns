import { winds } from '../src/study.js'
import { bowed, gestureLabels } from '../src/technique.js'
import { isUnpitched, techniqueLabels, tunings } from '../src/fretted.js'
import { strumShape } from '../src/strum-shapes.js'
import { ticksPerQuarter } from '../src/timing.js'
import React, { useEffect, useRef } from 'react'
import { pretty } from './format.js'
import './playing-guide.css'

const strokeText = { D: '↓', U: '↑' }
const strokeLabel = { D: 'Downstroke', U: 'Upstroke' }
const tuningNames = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']
const fingerNames = { p: 'Thumb', i: 'Index', m: 'Middle', a: 'Ring' }
const displayName = (name) => name[0].toUpperCase() + name.slice(1)

function stroke(event) {
  if (event.tie === 'stop' || event.tie === 'continue') return 'Held'
  const action = event.stroke ? strokeText[event.stroke] + (event.mute || isUnpitched(event.technique) ? 'X' : '') : event.rest ? '–' : isUnpitched(event.technique) ? 'X' : '●'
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
  if (['guitar', 'banjo', 'ukulele'].includes(score.instrument)) {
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

function ChordShape({ shape, strings, tuning }) {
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
      <div className="chord-shape__diagram" style={{ '--guide-strings': strings.length }} aria-hidden="true">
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
      {shape.bass ? <figcaption>
        Bass {shape.bass.string}/{shape.bass.fret} · Alt {shape.alt.string}/{shape.alt.fret}
      </figcaption> : <figcaption>{tuning.join(' · ')}</figcaption>}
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
  const isBowed = Object.hasOwn(bowed, score.instrument)
  const advanced = isBowed || score.patternId.startsWith('P18-')
  const fretted = advanced || ['guitar', 'banjo', 'ukulele'].includes(score.instrument)
  const picker = fretted && parts[0].name !== 'strum'
  const strummer = fretted && !picker
  const tuning = (tunings[score.instrument] ?? bowed[score.instrument] ?? []).toReversed().map(midi => tuningNames[midi % 12])
  const strings = tuning.map((_, i) => tuning.length - i)
  const attacks = parts.flatMap(part => part.events)
  const used = (values, present) => Object.entries(values).filter(([key]) => present(key)).map(([, label]) => label)
  const legend = [
    ...used({ D: '↓ Down', U: '↑ Up' }, key => attacks.some(event => (strummer ? event.stroke : event.pick) === key)),
    ...(strummer && attacks.some(event => event.accent) ? ['> Accent'] : []),
    ...(strummer && attacks.some(event => event.mute || isUnpitched(event.technique)) ? ['X Muted'] : []),
    ...(strummer && attacks.some(event => !event.stroke && event.pitches.length) ? ['● Bass'] : []),
    ...(strummer && attacks.some(event => event.tie === 'continue' || event.tie === 'stop') ? ['Held continues the previous chord'] : []),
    ...used({ hammer: 'H Hammer-on', pull: 'P Pull-off', tap: 'T Tap', slide: 'sl. Slide' },
      key => attacks.some(event => event.link === key)),
    ...used({ p: 'p Thumb', i: 'i Index', m: 'm Middle', a: 'a Ring' },
      key => attacks.some(event => event.pitches.some(pitch => pitch.finger === key))),
  ]
  const techniques = [...new Set(parts.flatMap(part => part.events.map(event => event.technique).filter(technique => techniqueLabels[technique])))]
  const writtenWind = winds[score.instrument]
  const rows = picker ? [...strings].reverse().map((string) => [string, 'String ' + string + (score.measures ? ' · ' + tuning[strings.indexOf(string)] : '')])
    : parts.map(part => [part.name, writtenWind ? 'Written' : part.name === 'right-holds' ? 'Hold' : displayName(part.name)])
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
  const [beats, unit] = exercise.meter
  const compound = score.measures && unit === 8 && beats >= 6 && beats % 3 === 0 ? 3 : 1
  const beat = 4 * ticksPerQuarter(score) / unit * compound
  const count = Array.from({ length: beats / compound }, (_, i) => i + 1)
  const density = Math.max(...parts.flatMap(part => measures.map(measure => measureEvents(part, measure).length)))
  const gcd = (a, b) => b ? gcd(b, a % b) : a
  const columnUnit = score.measures ? parts.flatMap(part => part.events)
    .reduce((unit, event) => gcd(unit, gcd(event.onset, event.duration)), beat) : 1
  const study = /^P(?:19|20)-/.test(score.patternId)
  const minBar = Math.max(strummer || picker ? 164 : 208, 54 + density * (advanced ? 38 : strummer || picker ? 24 : 38))
  return (
    <div className={['playing-guide', score.measures && 'playing-guide--written', study && 'playing-guide--study'].filter(Boolean).join(' ')}>
      {advanced && <p>{isBowed
        ? ['Open strings show 0.', attacks.some(event => event.pitches.some(pitch => pitch.left === 'T')) && 'T marks the thumb.'].filter(Boolean).join(' ')
        : 'Fret followed by left-hand finger in parentheses.'}</p>}
      {legend.length > 0 && <p>{legend.join(' · ')}</p>}
      {techniques.length > 0 && <p>{techniques.map(technique => techniqueLabels[technique]).join(' · ')}</p>}
      <div className="playing-guide__scroll" ref={guide} tabIndex={0} aria-label="Playing guide, scroll across measures">
        <div className="playing-guide__bars">
          {measures.map((measure, i) => {
            const { degree, chord, onset, duration = bar } = measure
            const voicing = strummer && score.measures && strumShape(score.instrument, chord)
            const shape = measure.shape ?? (voicing ? { strings: voicing } : null)
            const group = score.groups?.find(group => group.onset <= onset && onset < group.onset + group.duration)
            const label = measure.implicit ? 'Pickup' : group?.label ?? 'Measure ' + (i + 1)
            const actions = (advanced || study ? measureEvents(parts[0], measure) : []).map(event => ({
            event, label: [...gestureLabels(event), event.lyric?.text, event.lyric?.extend && '—',
                      event.breath && 'Breath', event.fermata && 'Fermata', event.glide && 'Glide',
                      event.dynamic, event.pitches[0]?.brass && (score.instrument === 'trumpet'
                        ? 'Valves ' + event.pitches[0].brass : 'Position ' + event.pitches[0].brass), event.hairpin && (event.hairpin === 'rise' ? 'Crescendo' : 'Diminuendo')]
                      .filter(Boolean).join(' · '),
          })).filter(({ label }) => label)
          return (
            <section key={degree} className="playing-guide__bar"
              aria-label={label + (chord ? ', ' + pretty(chord) : '')}
              style={{ '--guide-ticks': duration / columnUnit, '--guide-min': minBar + 'px' }}>
              <h3>{chord ? pretty(chord) : label}</h3>
              {shape && <ChordShape shape={shape} strings={strings} tuning={tuning} />}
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
                    <span aria-label={picker && score.measures ? label : undefined}>
                      {picker && score.measures ? key + ' · ' + tuning[strings.indexOf(key)] : label}
                    </span>
                    <div className="playing-guide__grid"
                      style={{ '--guide-beat': (100 / count.length) + '%' }}>
                      {events.map((event, j) => {
                        const content = picker ? event.pitches.filter((n) => n.string === key)
                          .map(p => isBowed ? p.left : advanced ? p.fret + (p.left == null ? '' : ` (${p.left})`) + (p.finger ?? '')
                            : score.measures ? p.fret + (p.finger ?? '') : p.finger).join('')
                          : strummer ? stroke(event) : event.pitches.map((p) => pretty((p.written ?? p).pitch) + (p.keyFinger ? ' (' + p.keyFinger + ')' : '')).join(' · ') || (isUnpitched(event.technique) ? 'X' : '–')
                        if (!content) return null
                        const active = event.onset <= tick && tick < event.onset + event.duration
                        const action = strummer && event.stroke
                          ? [strokeLabel[event.stroke], event.mute && 'muted', event.accent && 'accented']
                            .filter(Boolean).join(', ')
                          : content
                        const finger = picker && event.pitches.find(pitch => pitch.string === key)?.finger
                        const label = [action, fingerNames[finger], techniqueLabels[event.technique]].filter(Boolean).join(', ')
                        return <span className="playing-guide__step" key={j}
                          style={{ gridColumn: ((event.onset - onset) / columnUnit + 1) + ' / span ' + event.duration / columnUnit }}
                          aria-label={label} aria-current={active ? 'step' : undefined}>{content}</span>
                      })}
                    </div>
                  </div>
                )
              })}
              {writtenWind && writtenWind.interval[1] !== 0 && <div className="playing-guide__row">
                <span>Sounds</span>
                <div className="playing-guide__grid">
                  {measureEvents(parts[0], measure).map(event => {
                    const pitch = event.pitches[0]
                    if (!pitch) return null
                    return <span className="playing-guide__step" key={event.onset}
                      aria-label={`Written ${pretty(pitch.written.pitch)}, sounds ${pretty(pitch.pitch)}`}
                      aria-current={event.onset <= tick && tick < event.onset + event.duration ? 'step' : undefined}
                      style={{ gridColumn: ((event.onset - onset) / columnUnit + 1) + ' / span ' + event.duration / columnUnit }}>
                      {pretty(pitch.pitch)}
                    </span>
                  })}
                </div>
              </div>}
              {actions.length > 0 && <div className="playing-guide__row">
                <span>Action</span>
                <div className="playing-guide__grid">
                  {actions.map(({event, label}) => {
                    return <span className="playing-guide__step playing-guide__step--action" key={event.onset}
                      title={label} aria-label={label}
                      aria-current={event.onset <= tick && tick < event.onset + event.duration ? 'step' : undefined}
                      style={{ gridColumn: ((event.onset - onset) / columnUnit + 1) + ' / span ' + event.duration / columnUnit }}>
                      {label}
                    </span>
                  })}
                </div>
              </div>}
              {['P19-036', 'P19-037'].includes(score.patternId) && <div className="playing-guide__row">
                <span>Combined</span>
                <div className="playing-guide__grid">
                  {Array.from({ length: duration / columnUnit }, (_, slot) => {
                    const hands = parts.filter(part => part.events.some(event =>
                      event.onset === onset + slot * columnUnit && event.pitches.length))
                    return <span key={slot} className="playing-guide__step">{hands.map(part => part.name === 'right' ? 'R' : 'L').join('') || '·'}</span>
                  })}
                </div>
              </div>}
              {techniques.length > 0 && <div className="playing-guide__row">
                <span>Technique</span>
                <div className="playing-guide__grid">
                  {measureEvents(parts[0], measure).filter(event => event.technique).map(event =>
                    <span className="playing-guide__step" key={event.onset}
                      title={techniqueLabels[event.technique]} aria-label={techniqueLabels[event.technique]}
                      aria-current={event.onset <= tick && tick < event.onset + event.duration ? 'step' : undefined}
                      style={{ gridColumn: ((event.onset - onset) / columnUnit + 1) + ' / span ' + event.duration / columnUnit }}>
                      {{ dead: '×', 'palm-mute': 'P.M.', slap: 'S', pop: 'P', harmonic: '◇', staccato: '·', 'let-ring': 'L.R.', percussion: '×' }[event.technique]}
                    </span>)}
                </div>
              </div>}
            </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}

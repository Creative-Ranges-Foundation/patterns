import { Task } from './Task.jsx'
import { StickingGuide } from './StickingGuide.jsx'
import { percussionVoices } from '../src/voices.js'
import { stickingText } from './sticking.js'
import { PlayingGuide, groupSummary, activeHarmony } from './PlayingGuide.jsx'
import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronDown,
  RotateCcw,
  Download,
  Link2,
  Play,
  Square,
  Repeat2,
  FlipHorizontal2,
  Music2,
  LayoutGrid,
  Minus,
  Plus,
  AudioLines,
  CircleAlert,
  Check,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import 'pepperscore/style.css'
import 'crftiles/style.css'
import './style.css'
import { categories, fingerOrders, Pilot, TeachingNote } from './Pilot.jsx'
import {
  entries,
  preset,
  patterns,
  linkedSettings,
  choices,
  defaults,
  normalize,
  build,
  pretty,
  keysFor,
} from './model.js'
import { usePlayback } from './playback.js'

const PepperScore = lazy(() => import('pepperscore').then((m) => ({ default: m.PepperScore })))
const CrfTiles = lazy(() => import('crftiles').then((m) => ({ default: m.CrfTiles })))
const engrave = { barsPerLine: 'auto', zoom: 0.5, chordSymbols: true, names: false }
const wideBarEngrave = { ...engrave, barsPerLine: 1 }
const percussionEngrave = { ...wideBarEngrave, zoom: 'fit' }
const engravingXML = xml => xml.replaceAll('<kind>major-seventh</kind>', '<kind text="maj7">major-seventh</kind>')
const verovioBaseUrl = new URL('verovio/', location.href).href
const initial = linkedSettings(Object.fromEntries(new URLSearchParams(location.search)))

const patternOptions = Object.entries(categories).map(([id, name]) =>
  [name, Object.entries(entries).filter(([, row]) => (id === 'fingers' ? fingerOrders.some(order => order.id === row.id)
    : row.id.startsWith(id) && !fingerOrders.some(order => order.id === row.id))).map(([slug]) => [slug, patterns[slug]])])

function Field({ label, value, options, groups, onChange }) {
  return (
    <label className="field">
      {label}
      <span>
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {groups ? groups.map(([name, entries]) => (
            <optgroup key={name} label={name}>
              {entries.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
            </optgroup>
          )) : Object.entries(options).map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  )
}

function Export({ result }) {
  const menu = useRef()
  const files = [
    ['MusicXML', 'musicxml', result?.xml],
    ['Note·Tiles', 'tiles.json', result?.sheet],
    ['Exercise JSON', 'json', result?.input],
    ['Timed events', 'events.json', result?.score],
  ]
  function download(name, data) {
    const url = URL.createObjectURL(
      new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], {
        type: name === 'musicxml' ? 'application/xml' : 'application/json',
      }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download =
      result.input.pattern.id +
      '-' +
      (result.score.root?.name ?? 'rhythm') +
      (result.input.exercise.reverse ? '_rev' : '') +
      '.' +
      name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    menu.current.open = false
  }
  return (
    <details
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === 'Escape') menu.current.open = false
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) menu.current.open = false
      }}
    >
      <summary className="btn">
        <Download size={17} /> Export <ChevronDown size={15} />
      </summary>
      <div className="menu">
        {files.map(([text, name, data]) => (
          <button key={name} disabled={!data} onClick={() => download(name, data)}>
            {text}
          </button>
        ))}
      </div>
    </details>
  )
}

function Notation({ xml, sticking, player, onRender, onError }) {
  const viewport = useRef(null)
  const [width, setWidth] = useState(0)
  const [expansion, setExpansion] = useState(null)
  const expanded = expansion?.xml === xml && expansion.width === width
  const notation = useMemo(() => engravingXML(xml), [xml])
  useEffect(() => {
    const frame = viewport.current
    const observer = new ResizeObserver(() => setWidth(frame.clientWidth))
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  function drawn() {
    // PepperScore can shrink a single dense bar after it has exhausted its line breaks.
    // Give that bar more room inside the panel while keeping its playback geometry.
    if (!sticking) {
      const frame = viewport.current
      let required = expansion?.xml === xml && expansion.width === width ? expansion.minimum : frame.clientWidth
      for (const system of frame.querySelectorAll('.score-system')) {
        if (system.querySelectorAll('g.measure').length !== 1) continue
        const lines = [...system.querySelectorAll('.staff:first-of-type > path')].slice(0, 5)
        if (lines.length !== 5) continue
        const height = lines[4].getBoundingClientRect().top - lines[0].getBoundingClientRect().top
        if (height > 0 && height < 35.5) {
          const missing = system.getBoundingClientRect().width * (36 / height - 1)
          required = Math.max(required, frame.firstElementChild.clientWidth + Math.ceil(missing) + 24)
        }
      }
      if (required > (expanded ? expansion.minimum : frame.clientWidth)) {
        setExpansion({ xml, width, minimum: required })
        return
      }
    }
    onRender()
  }

  return (
    <div className="notation-scroll" ref={viewport}>
      <div style={expanded ? { minWidth: expansion.minimum } : undefined}>
        <PepperScore
          musicXml={notation}
          clock={player.clock}
          chrome="none"
          persist={false}
          audio={false}
          settings={sticking ? percussionEngrave : expanded ? wideBarEngrave : engrave}
          verovioBaseUrl={verovioBaseUrl}
          onRender={drawn}
          onError={onError}
        />
      </div>
    </div>
  )
}

function Preview({ result, player }) {
  const [failed, setFailed] = useState(null)
  const [renderedXml, setRenderedXml] = useState(null)
  const { xml, reason } = result
  const failure = failed?.result === result ? failed.viewer : ''
  const sheet = result.sheet ?? result.preview
  const sticking = ['snare', 'percussion'].includes(result.score.instrument)
  const guide = sticking || (result.score.parts && !sheet)
  const tilesPane = useRef(null)
  const event = player.position?.event
  useEffect(() => {
    if (!sheet || event == null) return
    // Direction arrows occupy slots but consume no playback time.
    const item = sheet.items.map((it, i) => (it.type === 'arrow' ? null : i)).filter((i) => i !== null)[
      event
    ]
    const slot = tilesPane.current?.querySelectorAll('.tile-slot')[item]
    slot?.classList.add('pulse-now')
    return () => slot?.classList.remove('pulse-now')
  }, [event, sheet])
  return (
    <div className="panes">
      <section className="panel" aria-busy={renderedXml !== xml && failure !== 'score'}>
        <h2>
          <Music2 />
          PepperScore <small>Notation</small>
        </h2>
        <Suspense fallback={<p>Loading notation…</p>}>
          {failure === 'score' ? (
            <p role="alert">Unable to load notation. Try reloading this page.</p>
          ) : (
            <Notation xml={xml} sticking={sticking} player={player}
              onRender={() => setRenderedXml(xml)}
              onError={() => setFailed({ result, viewer: 'score' })}
            />
          )}
        </Suspense>
      </section>
      <section className="panel" ref={tilesPane}>
        <h2>
          <LayoutGrid />
          {guide ? 'Playing guide' : 'Note·Tiles'}{' '}
          <small>
            {guide ? null : result.preview ? 'Visual guide' : sheet ? sheet.bpm + ' pulses/min' : 'Unavailable'}
          </small>
        </h2>
        {result.preview && (
          <p className="tile-guide">
            Pitch guide only. Playback follows the score. {reason}. Tile export is unavailable.
          </p>
        )}
        {sticking ? <StickingGuide score={result.score} position={player.position} /> :
          guide ? <PlayingGuide score={result.score} position={player.position} /> : sheet ? (
          <Suspense fallback={<p>Loading tiles…</p>}>
            {failure === 'tiles' ? (
              <p role="alert">Unable to load this tile sheet.</p>
            ) : (
              <CrfTiles
                doc={sheet}
                mode="static"
                chrome="none"
                tileSize={result.input.pattern.id === 'P06-001' ? 108 : 96}
                onError={() => setFailed({ result, viewer: 'tiles' })}
              />
            )}
          </Suspense>
        ) : (
          <div className="notice" role="status">
            <CircleAlert />
            <strong>{reason}</strong>
            <span>
              {reason.includes('single line')
                ? 'Choose Broken to show one note at a time.'
                : reason.includes('tempo')
                  ? 'Try a slower tempo or a longer note value.'
                  : 'Try C major or a shorter pattern. The full exercise is available in PepperScore.'}
            </span>
          </div>
        )}
      </section>
    </div>
  )
}

function App() {
  const [s, set] = useState(initial.settings)
  const [unknown, setUnknown] = useState(initial.unknown)
  const [copied, copy] = useState(false)
  const document = entries[s.pattern].document
  const isTask = Boolean(document.exercise.task)
  const { result, error } = useMemo(() => {
    try {
      return isTask ? {} : { result: build(s) }
    } catch (e) {
      return { error: e.message }
    }
  }, [s, isTask])
  const player = usePlayback(result?.score)
  const { position } = player
  const options = choices(s)
  function change(patch) {
    player.stop()
    const next = normalize({ ...s, ...patch })
    const url = new URL(location.href)
    const task = entries[next.pattern].document.exercise.task
    url.search = new URLSearchParams(task ? { pattern: next.pattern, tempo: next.tempo,
      ...(next.reverse && { reverse: 'true' }) } : next)
    history.replaceState(null, '', url)
    set(next)
    setUnknown(false)
    copy(false)
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href)
      copy(true)
      setTimeout(() => copy(false), 1800)
    } catch {
      window.prompt('Copy this exercise link', location.href)
    }
  }
  const groups = Array.from(new Set(result?.score.events.map((e) => e.group)))
  function choose(k, v) {
    if (k === 'pattern' && entries[v]) return change(preset(entries[v]))
    if (k === 'chord' && entries[s.pattern].id.startsWith('P01-'))
      return change({ pattern: 'arpeggio', chord: v })
    change({ [k]: v })
  }
  const field = (label, k, items) => (
    <Field label={label} value={s[k]} options={items} onChange={(v) => choose(k, v)} />
  )
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span className="mark">
              <AudioLines />
            </span>
            <strong>Creative Ranges</strong>
            <span>Foundation</span>
          </div>
          <div className="actions">
            <button className="btn link" onClick={share} aria-label="Copy link">
              {copied ? <Check size={17} /> : <Link2 size={17} />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
            {!isTask && <Export result={result} />}
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="headline">
          <h1>Pattern Explorer</h1>
          <Pilot select={change} />
          <button className="reset" onClick={() => change(defaults)}>
            <RotateCcw size={15} /> Reset
          </button>
        </div>
        {unknown && <p className="notice" role="status">Pattern not found. Showing Diatonic triads.</p>}
        <section aria-label="Exercise settings" className="settings">
          <Field label="Pattern" value={s.pattern} groups={patternOptions} onChange={value => choose('pattern', value)} />
          {!isTask && !options.sticking && !options.fixedKey && field(
            options.chord || options.pulse ? 'Root' : 'Key',
            'key',
            Object.fromEntries(keysFor(s).map((k) => [k, pretty(k)])),
          )}
          {!isTask && options.instruments && field(options.voice ? 'Voice' : 'Instrument', 'instrument', options.instruments)}
          {isTask || options.sticking || options.progression || options.pitchedScore || options.pulse || options.tonic
            ? null
            : options.chord
              ? field('Chord', 'chord', options.quality)
              : field('Scale', 'scale', options.scale)}
          {!isTask && !options.progression && !options.pitchedScore && !options.sticking && field('Rhythm', 'rhythm', options.rhythm)}
          {options.stack && (
            <Field
              label="Texture"
              options={{ broken: 'Broken', block: 'Block' }}
              value={s.block ? 'block' : 'broken'}
              onChange={(v) => change({ block: v === 'block' })}
            />
          )}
          <div className="tempo">
            Tempo
            <div>
              <button
                aria-label="Slower"
                disabled={s.tempo <= 40}
                onClick={() => change({ tempo: Math.max(40, s.tempo - 5) })}
              >
                <Minus size={16} />
              </button>
              <label>
                <input
                  type="number"
                  aria-label="Tempo"
                  key={s.tempo}
                  defaultValue={s.tempo}
                  min={40}
                  max={180}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.target.blur()
                  }}
                  onBlur={(e) => {
                    const value = Math.max(40, Math.min(180, Math.round(+e.target.value || s.tempo)))
                    e.target.value = value
                    if (value !== s.tempo) change({ tempo: value })
                  }}
                />{' '}
                bpm
              </label>
              <button
                aria-label="Faster"
                disabled={s.tempo >= 180}
                onClick={() => change({ tempo: Math.min(180, s.tempo + 5) })}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </section>
        {!isTask && <TeachingNote
          row={s.pattern === 'thirds' && s.scale.endsWith('pentatonic') ? null : entries[s.pattern]}
          restore={change}
        />}
        {isTask ? <Suspense fallback={<p role="status">Loading notation…</p>}>
          <Task key={s.pattern + s.tempo + s.reverse} document={document} tempo={s.tempo}
            reverse={s.reverse} onReverse={() => change({ reverse: !s.reverse })} Notation={Notation} />
        </Suspense> : error ? (
          <p role="alert">{error}</p>
        ) : (
          <>
            <section className="transport" aria-label="Playback">
              <div className="playrow">
                <button
                  className="play"
                  aria-label={position ? 'Stop' : 'Play exercise'}
                  onClick={() => (position ? player.stop() : player.play())}
                >
                  {position ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
                </button>
                <div className="track">
                  <strong>{result.input.exercise.title}</strong>
                  <span>
                    {result.score.bars ? [...new Set(result.score.bars.map(bar => bar.meter.join('/')))].join(' → ') : result.score.exercise.meter.join('/')} time <b>·</b> {result.score.events.length}{' '}
                    pulses <b>·</b> {result.input.pattern.id}
                  </span>
                </div>
                <button
                  className="loop flip"
                  aria-label="Reverse passage"
                  aria-pressed={s.reverse}
                  disabled={Boolean(options.reverseReason)}
                  title={options.reverseReason ?? (s.reverse ? 'Restore forward order' : 'Reverse passage')}
                  onClick={() => change({ reverse: !s.reverse })}
                >
                  <FlipHorizontal2 size={19} /> <span>Reverse</span>
                </button>
                <button className="loop" aria-pressed={player.loop} onClick={player.toggleLoop}>
                  <Repeat2 size={19} /> Loop
                </button>
              </div>
              {options.reverseReason && <p className="reverse-reason">{options.reverseReason}</p>}
              <div className="groups">
                {groups.map((g) => {
                  const events = result.score.events.filter((e) => e.group === g)
                  const harmony = events[0].harmony ?? activeHarmony(result.score, g)
                  const notes = options.percussion ? result.score.voices.filter(name =>
                    events.some(e => e.voice === name && !e.rest)).map(name => percussionVoices[name].label).join(' · ')
                    : options.sticking ? events.map(stickingText).join(' ')
                    : result.score.parts ? groupSummary(result.score, g) : events
                    .flatMap((e) => (e.pitches.length ? e.pitches.map((n) => pretty(n.name)) : ['–']))
                    .join(' ')
                  const groupName = result.score.groups?.find(group => group.group === g)?.label
                  const pickup = result.score.measures?.some(measure => measure.implicit && measure.onset === events[0].onset)
                  const label = options.percussion ? 'Bar ' : options.sticking ? 'Figure ' : 'Group '
                  return (
                    <button
                      key={g}
                      className={position?.group === g ? 'current' : ''}
                      onClick={() => player.play(g)}
                      title={'Play ' + label.toLowerCase() + g}
                    >
                      <strong>{pickup ? 'Pickup' : harmony ? pretty(harmony.symbol) : groupName ?? label + g}</strong>
                      <span>{notes}</span>
                    </button>
                  )
                })}
              </div>
              <div
                className="progress"
                style={{ width: position ? (100 * position.index) / position.total + '%' : '0%' }}
              />
            </section>
            {player.error && <p role="alert">{player.error}</p>}
            <Preview result={result} player={player} />
          </>
        )}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)

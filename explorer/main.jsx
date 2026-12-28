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
  AudioLines,
  CircleAlert,
  Check,
  Eye,
  EyeOff,
  SlidersHorizontal,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import 'pepperscore/style.css'
import 'crftiles/style.css'
import './style.css'
import { Field, Tempo } from './Controls.jsx'
import { Library } from './Library.jsx'
import { Stage } from './Stage.jsx'
import { Story, Practise } from './Story.jsx'
import { entries, linkedSettings, choices, normalize, preset, build, pretty, keysFor } from './model.js'
import { load, open, remember, save, storyFor, storyOf, surprise } from './discover.js'
import { usePlayback } from './playback.js'

const PepperScore = lazy(() => import('pepperscore').then((m) => ({ default: m.PepperScore })))
const CrfTiles = lazy(() => import('crftiles').then((m) => ({ default: m.CrfTiles })))
const engrave = { barsPerLine: 'auto', zoom: 0.5, chordSymbols: true, names: false }
const wideBarEngrave = { ...engrave, barsPerLine: 1 }
const percussionEngrave = { ...wideBarEngrave, zoom: 'fit' }
const engravingXML = xml => xml.replaceAll('<kind>major-seventh</kind>', '<kind text="maj7">major-seventh</kind>')
const verovioBaseUrl = new URL('verovio/', location.href).href

// The key a learner chose travels in history, so Back restores it along with the pattern.
function linked(state) {
  const params = Object.fromEntries(new URLSearchParams(location.search))
  const { settings, unknown } = linkedSettings(params)
  const own = preset(entries[settings.pattern]).key
  return { settings, unknown, key: state?.key ?? (params.key && settings.key !== own ? settings.key : null) }
}
const initial = linked(history.state)
const remembered = load()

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

function Preview({ result, player, panes, toggle }) {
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
  const second = guide ? 'Guide' : 'Tiles'
  const eye = shown => shown ? <Eye size={20} /> : <EyeOff size={20} />
  return (
    <section className="see" aria-label="Score and playing guide">
      <div className="pane-toggles">
        <button aria-pressed={panes.score} onClick={() => toggle('score')}>{eye(panes.score)} Score</button>
        <button aria-pressed={panes.tiles} onClick={() => toggle('tiles')}>{eye(panes.tiles)} {second}</button>
      </div>
      {(panes.score || panes.tiles) && <div className={'panes' + (panes.score && panes.tiles ? '' : ' panes-single')}>
      {panes.score && <section className="panel panel-score" aria-busy={renderedXml !== xml && failure !== 'score'}>
        <h2>
          <Music2 />
          Score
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
      </section>}
      {panes.tiles && <section className="panel panel-tiles" ref={tilesPane}>
        <h2>
          <LayoutGrid />
          {guide ? 'Playing guide' : 'Note·Tiles'}
          {!guide && !sheet && <small>Unavailable</small>}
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
      </section>}
      </div>}
    </section>
  )
}

function App() {
  const [s, set] = useState(initial.settings)
  const [chosenKey, setChosenKey] = useState(initial.key)
  const [unknown, setUnknown] = useState(initial.unknown)
  const [revealed, reveal] = useState(null)
  const [copied, copy] = useState(false)
  const [kept, keep] = useState(remembered)
  const row = entries[s.pattern]
  const { document } = row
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
  const story = storyFor(row, { revealed: revealed === s.pattern })

  function show(next, key, unknown = false) {
    player.stop()
    set(next)
    setChosenKey(key)
    setUnknown(unknown)
    reveal(null)
    copy(false)
  }
  function address(next) {
    const url = new URL(location.href)
    const { task } = entries[next.pattern].document.exercise
    url.search = new URLSearchParams(task ? { pattern: next.pattern, tempo: next.tempo,
      ...(next.reverse && { reverse: 'true' }) } : next)
    return url
  }
  // A new setting rewrites this page's link. A new pattern adds a page for Back to leave.
  function change(patch, key = chosenKey) {
    const next = normalize({ ...s, ...patch })
    history.replaceState({ key }, '', address(next))
    show(next, key)
  }
  function go(next, key) {
    history[next.pattern === s.pattern ? 'replaceState' : 'pushState']({ key }, '', address(next))
    show(next, key)
  }
  const visit = (row, key = null) => go(open(row, key), key)
  useEffect(() => {
    const back = ({ state }) => {
      const { settings, key, unknown } = linked(state)
      show(settings, key, unknown)
    }
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])
  useEffect(() => {
    window.document.title = row.name + ' · Pattern Explorer'
    keep(kept => ({ ...kept, recent: remember(kept.recent, row) }))
  }, [row])
  useEffect(() => save(kept), [kept])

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
    // Each arpeggio chord is a pattern of its own.
    if (k === 'chord' && row.id.startsWith('P01-'))
      return go(normalize({ ...s, pattern: 'arpeggio', chord: v }), chosenKey)
    change({ [k]: v })
  }
  const field = (label, k, items) => (
    <Field key={k} label={label} value={s[k]} options={items} onChange={(v) => choose(k, v)} />
  )
  const more = isTask ? [] : [
    options.pulse && field('Note', 'key', Object.fromEntries(keysFor(s).map((k) => [k, pretty(k)]))),
    options.instruments && field(options.voice ? 'Voice' : 'Instrument', 'instrument', options.instruments),
    !(options.sticking || options.progression || options.pitchedScore || options.pulse || options.tonic) &&
      (options.chord ? field('Chord', 'chord', options.quality) : field('Scale', 'scale', options.scale)),
    !(options.sticking || options.progression || options.pitchedScore) && field('Rhythm', 'rhythm', options.rhythm),
    options.stack && <Field key="texture" label="Texture" options={{ broken: 'Broken', block: 'Block' }}
      value={s.block ? 'block' : 'broken'} onChange={(v) => change({ block: v === 'block' })} />,
  ].filter(Boolean)
  const changed = !isTask && Object.entries(preset(row)).some(([name, value]) => s[name] !== value)
  // These notes describe seven-note scales.
  const practise = !(s.pattern === 'thirds' && s.scale.endsWith('pentatonic'))
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span className="mark">
              <AudioLines />
            </span>
            <strong>Pattern Explorer</strong>
            <span>Creative Ranges Foundation</span>
          </div>
          <div className="actions">
            <button className="btn link" onClick={share} aria-label="Copy link">
              {copied ? <Check size={18} /> : <Link2 size={18} />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
            {!isTask && <Export result={result} />}
          </div>
        </div>
      </header>
      <main className="explorer" data-pattern={row.id} data-slug={s.pattern}>
        <Stage settings={s} score={result?.score} position={position} unknown={unknown} stop={player.stop}
          pick={() => surprise(row, kept.recent)}
          land={row => visit(row)}
          visit={row => visit(row, chosenKey)}
          stepKeyTo={key => change({ key }, key)}
          library={<Library current={row.id} select={row => {
            visit(row)
            scrollTo(0, 0)
          }} />} />
        <div className="wrap">
          {isTask ? <Suspense fallback={<p role="status">Loading notation…</p>}>
            <Task key={s.pattern + s.tempo + s.reverse} document={document} settings={s} change={change}
              onReveal={done => reveal(done ? s.pattern : null)} Notation={Notation} />
          </Suspense> : error ? (
            <p role="alert">{error}</p>
          ) : (
            <section className="transport" aria-label="Playback">
              <div className="playrow">
                <button
                  className="play"
                  aria-label={position ? 'Stop' : 'Play exercise'}
                  onClick={() => (position ? player.stop() : player.play())}
                >
                  {position ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
                  {position ? 'Stop' : 'Play'}
                </button>
                <p className="track">
                  {result.score.bars ? [...new Set(result.score.bars.map(bar => bar.meter.join('/')))].join(' → ')
                    : result.score.exercise.meter.join('/')} time
                </p>
                <div className="play-options">
                  <Tempo value={s.tempo} onChange={tempo => change({ tempo })} />
                  <button
                    className="loop flip"
                    aria-label="Reverse passage"
                    aria-pressed={s.reverse}
                    disabled={Boolean(options.reverseReason)}
                    title={options.reverseReason ?? (s.reverse ? 'Restore forward order' : 'Reverse passage')}
                    onClick={() => change({ reverse: !s.reverse })}
                  >
                    <FlipHorizontal2 size={19} /> Reverse
                  </button>
                  <button className="loop" aria-pressed={player.loop} onClick={player.toggleLoop}>
                    <Repeat2 size={19} /> Loop
                  </button>
                </div>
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
          )}
          {player.error && <p role="alert">{player.error}</p>}
          <div className={'read' + (story ? '' : ' read-plain')}>
            {story && <Story story={story} />}
            {practise && <Practise row={row} />}
            {isTask && !story && storyOf(row) && <p className="story-later">Reveal the answer to read more about this one.</p>}
          </div>
          {result && <Preview result={result} player={player} panes={kept}
            toggle={pane => keep({ ...kept, [pane]: !kept[pane] })} />}
          {(more.length > 0 || changed) && <div className="extras">
            {more.length > 0 && <details className="more">
              <summary><SlidersHorizontal size={19} /> More options <ChevronDown size={18} /></summary>
              <div className="more-fields">{more}</div>
            </details>}
            {changed && <button className="reset" onClick={() => change(preset(row), null)}>
              <RotateCcw size={17} /> Reset
            </button>}
          </div>}
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)

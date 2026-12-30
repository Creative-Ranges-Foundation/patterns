import React, { useState, useCallback, useEffect, useMemo, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChevronDown,
  RotateCcw,
  Download,
  Link2,
  AudioLines,
  Check,
  SlidersHorizontal,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/space-grotesk'
import 'pepperscore/style.css'
import 'crftiles/style.css'
import './style.css'
import { Field } from './Controls.jsx'
import { Library } from './Library.jsx'
import { Stage } from './Stage.jsx'
import { Practise } from './Story.jsx'
import { patternName } from '../player/format.js'
import { Story } from '../player/Story.jsx'
import { Preview, Notation } from '../player/Preview.jsx'
import { Task } from '../player/Task.jsx'
import { Transport } from '../player/Transport.jsx'
import { entries, linkedSettings, choices, normalize, preset, build, pretty, keysFor } from './model.js'
import { hasKey, load, open, remember, save, storyFor, storyOf, surprise } from './discover.js'
import { usePlayback } from '../player/playback.js'

const PepperScore = lazy(() => import('pepperscore').then((m) => ({ default: m.PepperScore })))
const CrfTiles = lazy(() => import('crftiles').then((m) => ({ default: m.CrfTiles })))
const verovioBaseUrl = new URL('verovio/', location.href).href
const Score = props => <PepperScore {...props} chrome="none" persist={false} audio={false} verovioBaseUrl={verovioBaseUrl} />
const Tiles = props => <CrfTiles {...props} mode="static" chrome="none" />
const TaskNotation = props => <Notation {...props} Score={Score} />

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

function App() {
  const [s, set] = useState(initial.settings)
  const [chosenKey, setChosenKey] = useState(initial.key)
  const [unknown, setUnknown] = useState(initial.unknown)
  const [revealed, reveal] = useState(null)
  const [copied, copy] = useState(false)
  const [kept, keep] = useState(remembered)
  const row = entries[s.pattern]
  const { document } = row
  const name = patternName({ id: row.id, title: row.name, document }, hasKey(s) ? s.key : undefined)
  const isTask = Boolean(document.exercise.task)
  const { result, error } = useMemo(() => {
    try {
      return isTask ? {} : { result: build(s) }
    } catch (e) {
      return { error: e.message }
    }
  }, [s, isTask])
  const buildAttempt = useCallback(variant => build(s, variant), [s])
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
    window.document.title = name + ' · Pattern Explorer'
  }, [name])
  useEffect(() => {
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
        <Stage name={name} settings={s} score={result?.score} position={position} unknown={unknown} stop={player.stop}
          pick={() => surprise(row, kept.recent)}
          land={row => visit(row)}
          visit={row => visit(row, chosenKey)}
          stepKeyTo={key => change({ key }, key)}
          library={<Library current={row.id} select={row => {
            visit(row)
            scrollTo(0, 0)
          }} />} />
        <div className="wrap pattern-player">
          {isTask ? <Suspense fallback={<p role="status">Loading notation…</p>}>
            <Task key={s.pattern} document={document} settings={s} change={change}
              onReveal={done => reveal(done ? s.pattern : null)} Notation={TaskNotation}
              build={buildAttempt} tempo={{}} downloads />
          </Suspense> : error ? (
            <p role="alert">{error}</p>
          ) : (
            <Transport score={result.score} player={player}
              tempo={{ value: s.tempo, onChange: tempo => change({ tempo }) }}
              reverse={s.reverse} reverseReason={options.reverseReason} onReverse={() => change({ reverse: !s.reverse })} />
          )}
          {player.error && <p role="alert">{player.error}</p>}
          <div className={'read' + (story ? '' : ' read-plain')}>
            {story && <Story story={story} />}
            {practise && <Practise row={row} />}
            {isTask && !story && storyOf(row) && <p className="story-later">Reveal the answer to read more about this one.</p>}
          </div>
          {result && <Preview result={result} player={player} panes={kept} Score={Score} Tiles={Tiles} explorerHints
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

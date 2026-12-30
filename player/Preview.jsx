import React, { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import { CircleAlert, Eye, EyeOff, LayoutGrid, Music2 } from 'lucide-react'
import { PlayingGuide } from './PlayingGuide.jsx'
import { StickingGuide } from './StickingGuide.jsx'
import { Shape } from './Shape.jsx'

const engrave = { barsPerLine: 'auto', zoom: 0.5, chordSymbols: true, names: false }
const wideBarEngrave = { ...engrave, barsPerLine: 1 }
const rhythmMinimumWidth = 520
const engravingXML = xml => xml.replaceAll('<kind>major-seventh</kind>', '<kind text="maj7">major-seventh</kind>')

function followNotation(panel, clock) {
  let current = []
  const observer = new MutationObserver(revealNote)

  function revealNote() {
    if (!clock.playing || panel.scrollWidth <= panel.clientWidth) return
    const notes = [...panel.querySelectorAll('.reader-note.is-playing')]
    if (!notes.length || (notes.length === current.length && notes.every((note, i) => note === current[i]))) return
    current = notes
    const system = notes[0].closest('.score-system')
    const boxes = notes.filter(note => note.closest('.score-system') === system).map(note => note.getBoundingClientRect())
    const left = Math.min(...boxes.map(box => box.left))
    const right = Math.max(...boxes.map(box => box.right))
    const start = panel.getBoundingClientRect().left + panel.clientLeft
    const end = start + panel.clientWidth
    const padding = Math.min(24, Math.max(0, (panel.clientWidth - (right - left)) / 2))
    if (left < start) panel.scrollBy({ left: left - start - padding, behavior: 'instant' })
    else if (right > end) panel.scrollBy({ left: right - end + padding, behavior: 'instant' })
  }

  function watch() {
    if (clock.playing) {
      observer.observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
      revealNote()
    } else {
      observer.disconnect()
      current = []
    }
  }

  const unsubscribe = clock.subscribe(watch)
  watch()
  return () => {
    unsubscribe()
    observer.disconnect()
  }
}

export function Notation({ xml, score, sticking, player, Score, onRender, onError, text }) {
  const visual = Score ? <Engraving {...{ xml, sticking, player, Score, onRender, onError }} />
    : <Shape score={score} position={player.position} />
  return text
    ? <div className="notation-description" role={Score ? 'group' : 'img'} aria-label={text}>{visual}</div>
    : visual
}

function Engraving({ xml, sticking, player, Score, onRender, onError }) {
  const viewport = useRef(null)
  const [width, setWidth] = useState(0)
  const [expansion, setExpansion] = useState(null)
  const expanded = expansion?.xml === xml && expansion.width === width
  const minimum = sticking ? rhythmMinimumWidth : expanded ? expansion.minimum : undefined
  const scrollable = width > 0 && minimum > width
  const notation = useMemo(() => engravingXML(xml), [xml])
  const { clock } = player
  useEffect(() => followNotation(viewport.current, clock), [clock])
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
    <div className="notation-scroll" ref={viewport} tabIndex={scrollable ? 0 : undefined}
      role={scrollable ? 'region' : undefined} aria-label={scrollable ? 'Scrollable notation' : undefined}>
      <div style={minimum ? { minWidth: minimum } : undefined}>
        <Score
          musicXml={notation}
          clock={clock}
          settings={sticking || expanded ? wideBarEngrave : engrave}
          onRender={drawn}
          onError={onError}
        />
      </div>
    </div>
  )
}

export function Preview({ result, player, panes, toggle, Score, Tiles, scoreText, explorerHints = false }) {
  const [failed, setFailed] = useState(null)
  const [renderedXml, setRenderedXml] = useState(null)
  const { xml, reason } = result
  const tileReason = reason?.startsWith('Unsupported tile spelling') ? "Tiles aren't available in this key" : reason
  const failure = failed?.result === result ? failed.viewer : ''
  const sheet = Tiles && (result.sheet ?? result.preview)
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
  const showTiles = Boolean(guide || Tiles)
  const second = guide ? 'Guide' : 'Tiles'
  const eye = shown => shown ? <Eye size={20} /> : <EyeOff size={20} />
  return (
    <section className="see" aria-label="Score and playing guide">
      <div className="pane-toggles">
        <button aria-pressed={panes.score} onClick={() => toggle('score')}>{eye(panes.score)} Score</button>
        {showTiles && <button aria-pressed={panes.tiles} onClick={() => toggle('tiles')}>{eye(panes.tiles)} {second}</button>}
      </div>
      {(panes.score || (panes.tiles && showTiles)) && <div className={'panes' + (panes.score && panes.tiles && showTiles ? '' : ' panes-single')}>
      {panes.score && <section className="panel panel-score" aria-busy={Boolean(Score && renderedXml !== xml && failure !== 'score')}>
        <h2>
          <Music2 />
          Score
        </h2>
        <Suspense fallback={<p>Loading notation…</p>}>
          {failure === 'score' ? (
            <p role="alert">Unable to load notation. Try reloading this page.</p>
          ) : (
            <Notation xml={xml} score={result.score} sticking={sticking} player={player} Score={Score} text={scoreText}
              onRender={() => setRenderedXml(xml)}
              onError={() => setFailed({ result, viewer: 'score' })} />
          )}
        </Suspense>
      </section>}
      {panes.tiles && showTiles && <section className="panel panel-tiles" ref={tilesPane}>
        <h2>
          <LayoutGrid />
          {guide ? 'Playing guide' : 'Note·Tiles'}
          {!guide && !sheet && <small>Unavailable</small>}
        </h2>
        {explorerHints && sheet && result.preview && (
          <p className="tile-guide">
            Pitch guide only. Playback follows the score. {tileReason}. Tile export is unavailable.
          </p>
        )}
        {sticking ? <StickingGuide score={result.score} position={player.position} /> :
          guide ? <PlayingGuide score={result.score} position={player.position} /> : sheet ? (
          <Suspense fallback={<p>Loading tiles…</p>}>
            {failure === 'tiles' ? (
              <p role="alert">Unable to load this tile sheet.</p>
            ) : (
              <Tiles
                doc={sheet}
                tileSize={result.input.pattern.id === 'P06-001' ? 108 : 96}
                onError={() => setFailed({ result, viewer: 'tiles' })}
              />
            )}
          </Suspense>
        ) : (
          <div className="notice" role="status">
            <CircleAlert />
            <strong>{tileReason}</strong>
            {explorerHints && <span>
              {reason.includes('single line')
                ? 'Choose Broken to show one note at a time.'
                : reason.includes('tempo')
                  ? 'Try a slower tempo or a longer note value.'
                  : 'Try C major or a shorter pattern. The full exercise is available in PepperScore.'}
            </span>}
          </div>
        )}
      </section>}
      </div>}
    </section>
  )
}

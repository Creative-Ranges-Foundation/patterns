import React, { Suspense, useCallback, useMemo, useState } from 'react'
import { KeyStepper } from './Controls.jsx'
import { Preview, Notation } from './Preview.jsx'
import { Story } from './Story.jsx'
import { Task } from './Task.jsx'
import { Transport } from './Transport.jsx'
import { adjacentKey, patternName, pretty } from './format.js'
import { usePlayback } from './playback.js'
import { buildPattern, initialSettings, scoreText } from './settings.js'
import './player.css'

export { patternText } from './settings.js'

const describeTaskScore = (score, revealed) => revealed ? scoreText('Answer notation', score)
  : scoreText('Learner notation', score, { written: true })

export function PatternPlayer(props) {
  const { pattern, initialKey, initialBpm } = props
  return <Exercise key={JSON.stringify([pattern.id, initialKey, initialBpm])} {...props} />
}

function Exercise({ pattern, initialKey, initialBpm, Score, Tiles }) {
  const { document, controls, story } = pattern
  const [settings, set] = useState(() => initialSettings(pattern, initialKey, initialBpm))
  const [revealed, reveal] = useState(false)
  const [panes, setPanes] = useState({ score: true, tiles: true })
  const { task } = document.exercise
  const title = patternName(pattern, settings.key)
  const build = useCallback(variant => buildPattern(pattern, settings, variant), [pattern, settings])
  const notation = useCallback(props => <Notation {...props} Score={Score} />, [Score])
  const { result, error } = useMemo(() => {
    if (task) return {}
    try {
      return { result: build() }
    } catch (error) {
      return { error: error.message }
    }
  }, [build, task])
  const player = usePlayback(result?.score)
  function change(patch) {
    player.stop()
    if (task) reveal(false)
    set(current => ({ ...current, ...patch }))
  }
  const authored = document.exercise.root ?? document.exercise.tonic
  const key = settings.key ?? authored?.slice(0, -1)
  const keys = controls.keys
  const tempo = controls.tempo && { ...controls.tempo, value: settings.tempo,
    onChange: tempo => change({ tempo }) }
  const toggle = pane => setPanes(current => ({ ...current, [pane]: !current[pane] }))
  return (
    <section className="pattern-player pattern-embed" aria-label={task ? 'Listening task' : title}>
      {keys.length > 0 && <KeyStepper value={key} name={name => ({ name: pretty(name) })}
        step={by => adjacentKey(keys, key, by)}
        onChange={key => change({ key })} />}
      {task ? <Suspense fallback={<p role="status">Loading notation…</p>}>
        <Task document={document} settings={settings} change={change}
          onReveal={reveal} Notation={notation} build={build} tempo={tempo} describeScore={describeTaskScore} />
      </Suspense> : error ? <p role="alert">{error}</p> : <>
        <Preview result={result} player={player} panes={panes} toggle={toggle} Score={Score} Tiles={controls.tiles ? Tiles : undefined}
          scoreText={scoreText(title, result.score)} />
        <Transport score={result.score} player={player} tempo={tempo} reverse={settings.reverse}
          reverseReason={document.pattern.reverseReason} onReverse={() => change({ reverse: !settings.reverse })} />
      </>}
      {player.error && <p role="alert">{player.error}</p>}
      {story && (!task || revealed) && <details className="pattern-story">
        <summary>What is this?</summary>
        <Story story={story} />
      </details>}
    </section>
  )
}

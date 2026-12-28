import React, { useEffect, useMemo, useRef, useState } from 'react'
import { musicXML } from '../src/index.js'
import { Play, Square, FlipHorizontal2, Check } from 'lucide-react'
import { build } from './model.js'
import { Tempo } from './Controls.jsx'
import { usePlayback } from './playback.js'

export function Task({ document, settings, change, onReveal, Notation }) {
  const [variant, setVariant] = useState(0)
  const [selection, select] = useState('')
  const [stage, setStage] = useState(0)
  const [played, setPlayed] = useState(false)
  const [notationError, setNotationError] = useState(false)
  const result = useRef(null)
  const prompt = useRef(null)
  const { task } = useMemo(() => build(settings, variant), [settings, variant])
  const player = usePlayback(task.audio)
  const solution = usePlayback(task.answer.score)
  const revealed = stage > 0
  const stages = task.answer.stages.length
  const final = stage > stages
  const xml = useMemo(() => musicXML(revealed ? task.answer.stages[stage - 1] ?? task.answer.score : task.learner),
    [task, revealed, stage])
  const name = document.pattern.id + (variant ? '-' + (variant + 1) : '')
  useEffect(() => {
    if (stage) result.current?.focus()
  }, [stage])
  function reset(next) {
    player.stop()
    solution.stop()
    setVariant(next)
    setStage(0)
    setPlayed(false)
    setNotationError(false)
    select('')
    onReveal(false)
    prompt.current?.focus()
  }
  function download(answer) {
    const data = answer ? musicXML(task.answer.score) : musicXML(task.learner)
    const url = URL.createObjectURL(new Blob([data], { type: 'application/xml' }))
    const link = window.document.createElement('a')
    link.href = url
    link.download = name + (answer ? '-answer' : '-learner') + '.musicxml'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const another = document.exercise.task.variants.length > 0
  return <section className="task" aria-labelledby="task-title">
    <div className="transport task-listen">
      <h2 id="task-title" ref={prompt} tabIndex={-1}>{task.prompt}</h2>
      {task.set && <p className="task-set">{task.set}</p>}
      <div className="playrow">
        <button className="play" onClick={() => {
          if (player.position) {
            player.stop()
            return
          }
          solution.stop()
          setPlayed(true)
          player.play(undefined, task.timing)
        }}>
          {player.position ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
          {player.position ? 'Stop' : played ? 'Replay' : 'Play'}
        </button>
        <p className="task-phase" role="status">{player.position ? player.position.phase ?? 'Listen' : ''}</p>
        <div className="play-options">
          <Tempo value={settings.tempo} onChange={tempo => change({ tempo })} />
          {!task.reverseReason && <button className="loop" aria-pressed={settings.reverse}
            onClick={() => change({ reverse: !settings.reverse })}><FlipHorizontal2 size={19} /> Reverse</button>}
        </div>
      </div>
    </div>
    {(player.error || solution.error) && <p role="alert">{player.error || solution.error}</p>}
    {!revealed && (task.choices ? <fieldset className="answers">
      <legend>Your answer</legend>
      {task.choices.map(choice => <label key={choice} className="answer">
        <input type="radio" name="task-choice" checked={selection === choice} onChange={() => select(choice)} />
        <span>{choice}</span>
        <Check aria-hidden="true" />
      </label>)}
    </fieldset> : <button className="answered" aria-pressed={Boolean(selection)} onClick={() => select('answered')}>
      I’ve answered {selection && <Check size={20} />}
    </button>)}
    {revealed && <div className="task-result" ref={result} tabIndex={-1} role="status" aria-atomic="true">
      {final ? <>
        {task.choices && <strong className={selection === task.answer.choice ? 'task-correct' : 'task-incorrect'}>
          {selection === task.answer.choice ? 'Correct.' : 'Incorrect.'}
        </strong>}
        {task.kind === 'create' && <strong>One possible answer</strong>}
        <p>{task.answer.text}</p>
        {task.answer.criteria && <p>{task.answer.criteria}</p>}
      </> : <p>Answer stage {stage} of {stages + 1}</p>}
    </div>}
    <div className="task-actions">
      {!final && <button className="btn" disabled={!selection} onClick={() => {
        player.stop()
        setStage(stage + 1)
        onReveal(stage + 1 > stages)
      }}>{revealed ? 'Reveal more' : 'Reveal'}</button>}
      {another && <button className={final ? 'btn' : 'btn btn-quiet'}
        onClick={() => reset((variant + 1) % (document.exercise.task.variants.length + 1))}>Another</button>}
      {final && <button className="btn btn-quiet" onClick={() => {
        player.stop()
        if (solution.position) solution.stop()
        else solution.play()
      }}>{solution.position ? 'Stop answer' : 'Play answer'}</button>}
      {revealed && <button className={final && !another ? 'btn' : 'btn btn-quiet'} onClick={() => reset(variant)}>Retry</button>}
    </div>
    {notationError && <p role="alert">Could not render the notation.</p>}
    {(task.notation || revealed) && <div className="task-notation"><Notation key={variant + '-' + stage} xml={xml} player={final ? solution : player}
      onRender={() => setNotationError(false)} onError={() => setNotationError(true)} /></div>}
    <p className="task-sheets">
      <button onClick={() => download(false)}>Download learner sheet</button>
      {final && <button onClick={() => download(true)}>Download answer sheet</button>}
    </p>
  </section>
}

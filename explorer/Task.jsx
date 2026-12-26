import React, { useEffect, useMemo, useRef, useState } from 'react'
import { generateTask, musicXML } from '../src/index.js'
import { usePlayback } from './playback.js'

export function Task({ document, tempo, reverse, onReverse, Notation }) {
  const [variant, setVariant] = useState(0)
  const [selection, select] = useState('')
  const [stage, setStage] = useState(0)
  const [played, setPlayed] = useState(false)
  const [notationError, setNotationError] = useState(false)
  const result = useRef(null)
  const prompt = useRef(null)
  const task = useMemo(() => generateTask({ ...document, exercise: { ...document.exercise, bpm: tempo, reverse } }, variant),
    [document, tempo, reverse, variant])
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
  return <section className="task" aria-labelledby="task-title">
    <h2 id="task-title" ref={prompt} tabIndex={-1}>{document.exercise.title}</h2>
    <p>{task.prompt}</p>
    {task.set && <p>{task.set}</p>}
    <div className="task-controls">
      <button className="btn" onClick={() => {
        if (player.position) {
          player.stop()
          return
        }
        solution.stop()
        setPlayed(true)
        player.play(undefined, task.timing)
      }}>{player.position ? 'Stop' : played ? 'Replay' : 'Play'}</button>
      {!task.reverseReason && <button className="btn" aria-pressed={reverse} onClick={onReverse}>Reverse</button>}
      <button className="btn" onClick={() => download(false)}>Download learner sheet</button>
    </div>
    <p role="status">{player.position ? player.position.phase ?? 'Listen' : ''}</p>
    {(player.error || solution.error) && <p role="alert">{player.error || solution.error}</p>}
    {!revealed && (task.choices ? <fieldset>
      <legend>Your answer</legend>
      {task.choices.map(choice => <label key={choice}>
        <input type="radio" name="task-choice" checked={selection === choice} onChange={() => select(choice)} />
        {choice}
      </label>)}
    </fieldset> : <button className="btn" aria-pressed={Boolean(selection)} onClick={() => select('answered')}>I’ve answered</button>)}
    <div className="task-controls">
      {!final && <button className="btn" disabled={!selection} onClick={() => {
        player.stop()
        setStage(stage + 1)
      }}>{revealed ? 'Reveal more' : 'Reveal'}</button>}
      <button className="btn" onClick={() => reset(variant)}>Retry</button>
      {document.exercise.task.variants.length > 0 && <button className="btn"
        onClick={() => reset((variant + 1) % (document.exercise.task.variants.length + 1))}>Another</button>}
    </div>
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
    {final && <div className="task-controls">
      <button className="btn" onClick={() => {
        player.stop()
        if (solution.position) solution.stop()
        else solution.play()
      }}>{solution.position ? 'Stop answer' : 'Play answer'}</button>
      <button className="btn" onClick={() => download(true)}>Download answer sheet</button>
    </div>}
    {notationError && <p role="alert">Could not render the notation.</p>}
    {(task.notation || revealed) && <Notation key={variant + '-' + stage} xml={xml} player={final ? solution : player}
      onRender={() => setNotationError(false)} onError={() => setNotationError(true)} />}
    {task.reverseReason && <p className="reverse-reason">Forward only. {task.reverseReason}</p>}
  </section>
}

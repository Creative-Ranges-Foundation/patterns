import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { musicXML } from '../src/index.js'
import { Play, Square, FlipHorizontal2, Check } from 'lucide-react'
import { Tempo } from './Controls.jsx'
import { usePlayback } from './playback.js'

const freshAttempt = (settings, variant = 0) =>
  ({ settings, variant, selection: '', stage: 0, played: false, notationError: false })

export function Task({ document, settings, change, onReveal, Notation, build, tempo, describeScore, downloads = false }) {
  const id = useId()
  const [attempt, setAttempt] = useState(() => freshAttempt(settings))
  if (attempt.settings !== settings) setAttempt(freshAttempt(settings))
  const { variant, selection, stage, played, notationError } = attempt
  const update = patch => setAttempt(current => current.settings === settings ? { ...current, ...patch } : current)
  const result = useRef(null)
  const prompt = useRef(null)
  const { task } = useMemo(() => build(variant), [build, variant])
  const player = usePlayback(task.audio)
  const solution = usePlayback(task.answer.score)
  const revealed = stage > 0
  const stages = task.answer.stages.length
  const final = stage > stages
  const score = revealed ? task.answer.stages[stage - 1] ?? task.answer.score : task.learner
  const xml = useMemo(() => musicXML(score), [score])
  const name = document.pattern.id + (variant ? '-' + (variant + 1) : '')
  useEffect(() => {
    if (stage) result.current?.focus()
  }, [stage])
  useEffect(() => {
    player.stop()
    solution.stop()
  }, [settings])
  function reset(next) {
    player.stop()
    solution.stop()
    setAttempt(freshAttempt(settings, next))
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
  return <section className="task" aria-labelledby={id}>
    <div className="transport task-listen">
      <h2 id={id} ref={prompt} tabIndex={-1}>{task.prompt}</h2>
      {task.set && <p className="task-set">{task.set}</p>}
      <div className="playrow">
        <button className="play" onClick={() => {
          if (player.position) {
            player.stop()
            return
          }
          solution.stop()
          update({ played: true })
          player.play(undefined, task.timing)
        }}>
          {player.position ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
          {player.position ? 'Stop' : played ? 'Replay' : 'Play'}
        </button>
        <p className="task-phase" role="status">{player.position ? player.position.phase ?? 'Listen' : ''}</p>
        <div className="play-options">
          {tempo && <Tempo {...tempo} value={settings.tempo} onChange={tempo => change({ tempo })} />}
          {!task.reverseReason && <button className="loop" aria-pressed={settings.reverse}
            onClick={() => change({ reverse: !settings.reverse })}><FlipHorizontal2 size={19} /> Reverse</button>}
        </div>
      </div>
    </div>
    {(player.error || solution.error) && <p role="alert">{player.error || solution.error}</p>}
    {!revealed && (task.choices ? <fieldset className="answers">
      <legend>Your answer</legend>
      {task.choices.map(choice => <label key={choice} className="answer">
        <input type="radio" name={id} checked={selection === choice} onChange={() => update({ selection: choice })} />
        <span>{choice}</span>
        <Check aria-hidden="true" />
      </label>)}
    </fieldset> : <button className="answered" aria-pressed={Boolean(selection)} onClick={() => update({ selection: 'answered' })}>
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
        update({ stage: stage + 1 })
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
    {(task.notation || revealed) && <div className="task-notation"><Notation key={JSON.stringify([variant, stage, settings.tempo, settings.reverse])} xml={xml} score={score}
      text={describeScore?.(score, revealed)}
      player={final ? solution : player}
      onRender={() => notationError && update({ notationError: false })}
      onError={() => !notationError && update({ notationError: true })} /></div>}
    {downloads && <p className="task-sheets">
      <button onClick={() => download(false)}>Download learner sheet</button>
      {final && <button onClick={() => download(true)}>Download answer sheet</button>}
    </p>}
  </section>
}

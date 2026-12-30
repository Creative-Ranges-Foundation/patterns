import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Dices } from 'lucide-react'
import { catalogue } from '../catalogue/index.js'
import { families, hasKey, keyName, related, stepKey } from './discover.js'
import { entries } from './model.js'
import { Shape } from '../player/Shape.jsx'
import { KeyStepper } from '../player/Controls.jsx'

const spinTime = 800
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// At either end the button stays focusable, so stepping by keyboard never drops focus.
function Neighbour({ row, direction, visit }) {
  const back = direction === 'previous'
  return (
    <button className={'neighbour neighbour-' + direction} aria-disabled={!row} onClick={() => row && visit(row)}
      aria-label={(back ? 'Previous: ' : 'Next: ') + (row?.name ?? 'none')}>
      {back && <ChevronLeft />}
      <span>{row?.name ?? (back ? 'First one' : 'Last one')}</span>
      {!back && <ChevronRight />}
    </button>
  )
}

function RelatedStepper({ row, visit }) {
  const place = related(row)
  if (!place) return null
  return (
    <div className="stepper related-stepper" role="group" aria-label="Related patterns">
      <Neighbour row={place.previous} direction="previous" visit={visit} />
      <p aria-live="polite">
        <span className="stepper-label">Related</span>
        <strong>{place.position} of {place.total}</strong>
      </p>
      <Neighbour row={place.next} direction="next" visit={visit} />
    </div>
  )
}

export function Stage({ name, settings, score, position, library, pick, stop, land, visit, stepKeyTo, unknown }) {
  const row = entries[settings.pattern]
  const [spin, setSpin] = useState(null)
  const [landed, setLanded] = useState('')
  const timer = useRef(0)
  // A spin belongs to the pattern it left, so the reel goes in the same render that shows the new one.
  const reel = spin?.from === row ? spin.names : null
  useEffect(() => () => {
    clearTimeout(timer.current)
    setSpin(null)
  }, [row])

  function tryMe() {
    if (reel) return
    stop()
    const target = pick()
    if (!target) return
    const finish = () => {
      land(target)
      setLanded(target.name)
    }
    if (still()) return finish()
    setSpin({ from: row, names: [row.name, ...Array.from({ length: 7 }, () =>
      catalogue[Math.floor(Math.random() * catalogue.length)].name), target.name] })
    timer.current = setTimeout(finish, spinTime)
  }

  return (
    <div className="stage">
      <div className="wrap stage-inner">
        <div className="discover">
          <button className={'try-me' + (reel ? ' spinning' : '')} onClick={tryMe}>
            <span className="try-me-mark"><Dices /></span>
            Try me
          </button>
          {library}
        </div>
        {unknown && <p className="unknown" role="status">Pattern not found. Showing Diatonic triads.</p>}
        <div className={'title' + (reel ? ' title-spinning' : '')}>
          <h1>{name}</h1>
          {reel && <div className="reel" aria-hidden="true">
            <div style={{ '--reel-steps': reel.length - 1 }}>{reel.map((name, i) => <span key={i}>{name}</span>)}</div>
          </div>}
          <p className="kind">{families[row.id.slice(0, 3)]}, {row.level.toLowerCase()}</p>
        </div>
        <p className="sr-only" role="status">{landed && 'You landed on ' + landed}</p>
        {score && <Shape score={score} position={position} />}
        <div className="steppers">
          {hasKey(settings) && <KeyStepper value={settings.key} step={by => stepKey(settings, by)}
            name={key => keyName({ ...settings, key })} onChange={stepKeyTo} />}
          <RelatedStepper row={row} visit={visit} />
        </div>
      </div>
    </div>
  )
}

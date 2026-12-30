import React, { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'

export function KeyStepper({ value, name: describe, step, onChange }) {
  const { name, other } = describe(value)
  const to = by => describe(step(by)).name
  return (
    <div className="stepper key-stepper" role="group" aria-label="Key">
      <button aria-label={'Key down to ' + to(-1)} onClick={() => onChange(step(-1))}><ChevronLeft /></button>
      <p aria-live="polite">
        <span className="stepper-label">Key</span>
        <strong>{name}</strong>{other && <span className="key-other">, also called {other}</span>}
      </p>
      <button aria-label={'Key up to ' + to(1)} onClick={() => onChange(step(1))}><ChevronRight /></button>
    </div>
  )
}

export function Tempo({ value, onChange, min = 40, max = 180 }) {
  const input = useRef(null)
  useEffect(() => {
    input.current.value = String(value)
  }, [value])
  const commit = field => {
    const entered = field.valueAsNumber
    const next = Number.isFinite(entered) ? Math.max(min, Math.min(max, Math.round(entered))) : value
    field.value = String(next)
    if (next !== value) onChange(next)
  }
  const step = by => {
    const next = Math.max(min, Math.min(max, value + by))
    if (next !== value) onChange(next)
  }
  return (
    <div className="tempo" role="group" aria-label="Speed">
      <button aria-label="Slower" aria-disabled={value <= min} onClick={() => step(-5)}><Minus size={18} /></button>
      <label>
        <input
          type="number"
          aria-label="Tempo"
          ref={input}
          defaultValue={value}
          min={min}
          max={max}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit(event.currentTarget)
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              event.currentTarget.value = String(value)
            }
          }}
          onBlur={event => commit(event.currentTarget)}
        />
        <span>bpm</span>
      </label>
      <button aria-label="Faster" aria-disabled={value >= max} onClick={() => step(5)}><Plus size={18} /></button>
    </div>
  )
}

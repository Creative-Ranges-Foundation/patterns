import React from 'react'
import { Minus, Plus } from 'lucide-react'

export function Field({ label, value, options, onChange }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select>
    </label>
  )
}

export function Tempo({ value, onChange }) {
  const set = next => onChange(Math.max(40, Math.min(180, next)))
  return (
    <div className="tempo" role="group" aria-label="Speed">
      <button aria-label="Slower" disabled={value <= 40} onClick={() => set(value - 5)}><Minus size={18} /></button>
      <label>
        <input
          type="number"
          aria-label="Tempo"
          key={value}
          defaultValue={value}
          min={40}
          max={180}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.target.blur()
          }}
          onBlur={(e) => {
            const next = Math.max(40, Math.min(180, Math.round(+e.target.value || value)))
            e.target.value = next
            if (next !== value) onChange(next)
          }}
        />
        <span>bpm</span>
      </label>
      <button aria-label="Faster" disabled={value >= 180} onClick={() => set(value + 5)}><Plus size={18} /></button>
    </div>
  )
}

import React, { useRef, useState } from 'react'
import { BookOpen, ChevronRight, X } from 'lucide-react'
import { pilot, catalogue, catalogueAliases, kit, wave2, wave3, wave4, wave5, wave6, wave7, wave8, wave9, wave10, wave11, wave12, wave1 } from '../catalogue/index.js'
import { preset, pretty } from './model.js'
import './pilot.css'

export const categories = {
  P01: 'Arpeggios',
  P02: 'Broken chords',
  P03: 'Scale sequences',
  P04: 'Intervals',
  P05: 'Foundations',
  P06: 'Triads',
  P07: 'Extended harmony',
  P08: 'Pentatonic',
  P09: 'Blues',
  P10: 'Chromatic',
  P11: 'Digital cells',
  P12: 'Jazz and bebop',
  P13: 'Pedals and ostinatos',
  P14: 'Bass',
  P15: 'Keyboard',
  P16: 'Strumming',
  P17: 'Fingerpicking',
  P18: 'Fretted technique',
  P19: 'Keyboard technique',
  P20: 'Voice, wind and brass',
  fingers: 'Finger orders',
  P21: 'Bowed strings',
  P22: 'Rhythm',
  P23: 'Rudiments',
  P24: 'Musicianship and ear training',
}
const examples = catalogue.map((row) => {
  const aliasNames = catalogueAliases.filter(alias => alias.target === row.id).flatMap(alias => [alias.id, alias.name])
  return { ...row, aliasNames }
})
export const fingerOrders = wave10.filter(row => row.id.startsWith('P18-') && Number(row.id.slice(-3)) <= 24)
const counts = Object.fromEntries(Object.keys(categories).map(id => [id, examples.filter(row => row.id.startsWith(id)).length]))
counts.fingers = fingerOrders.length
const chords = [...new Set(examples.flatMap((row) => row.contains))].sort()
export function Pilot({ select }) {
  const dialog = useRef(null)
  const [family, setFamily] = useState('')
  const [query, setQuery] = useState('')
  const [chord, setChord] = useState('')
  const [scope, setScope] = useState('contains')
  const collection = { pilot, wave1, wave2, wave3, wave4, wave5, wave6, wave7, wave8, wave9, wave10, wave11, wave12, fingers: fingerOrders, kit }[family]
  const filtered = examples.filter(
    (row) =>
      (!family || (collection ? collection.some((p) => p.id === row.id)
        : row.id.startsWith(family))) &&
      (!chord || row[scope].includes(chord)) &&
      [row.id, row.name, row.level, row.document.exercise.title, ...row.aliases, ...row.aliasNames, ...row.instruments]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <button className="browse" onClick={() => dialog.current.showModal()}>
        <BookOpen size={17} />
        Pattern library <b>{catalogue.length}</b>
      </button>
      <dialog ref={dialog} className="library" aria-labelledby="library-title">
        <div className="library-top">
          <button className="close" aria-label="Close library" onClick={() => dialog.current.close()}>
            <X />
          </button>
          <h2 id="library-title">Pattern library</h2>
          <p>Choose a starting exercise. Chord filters use the original keys.</p>
          <div className="family">
            <select aria-label="Collection" value={family} onChange={(e) => setFamily(e.target.value)}>
              <option value="">All patterns</option>
              <option value="wave1">Wave 1</option>
              <option value="wave2">Wave 2</option>
              <option value="wave3">Wave 3 · Rhythm</option>
              <option value="wave4">Wave 4</option>
              <option value="wave5">Wave 5</option>
              <option value="wave6">Wave 6</option>
              <option value="wave7">Wave 7 · {wave7.length}</option>
              <option value="wave8">Wave 8 · {wave8.length}</option>
              <option value="wave9">Wave 9 · {wave9.length}</option>
              <option value="wave12">Wave 12 · {wave12.length}</option>
              <option value="wave11">Wave 11 · {wave11.length}</option>
              <option value="wave10">Wave 10 · {wave10.length}</option>
              <option value="kit">Kit</option>
              <option value="pilot">Original pilot</option>
              {Object.entries(categories).map(([id, name]) => (
                <option key={id} value={id}>
                  {name} · {counts[id]}
                </option>
              ))}
            </select>
            <span role="status">{filtered.length} results</span>
            <button
              onClick={() => {
                setFamily('')
                setScope('contains')
                setChord('')
                setQuery('')
              }}
            >
              Clear filters
            </button>
          </div>
          <div className="filters">
            <input
              type="search"
              aria-label="Search patterns"
              placeholder="Name, alias, ID or instrument"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Chord relationship"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="contains">Contains</option>
              <option value="focus">Practises</option>
            </select>
            <select
              aria-label="Reference chord"
              value={chord}
              onChange={(e) => setChord(e.target.value)}
            >
              <option value="">Any chord</option>
              {chords.map((c) => (
                <option key={c} value={c}>
                  {pretty(c)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="results">
          {filtered.map((row) => (
            <button
              key={row.id}
              onClick={() => {
                dialog.current.close()
                select(preset(row))
              }}
            >
              <span>
                <strong>{row.name}</strong>
                <small>
                  {row.document.exercise.title} · {row.document.exercise.bpm} bpm
                </small>
              </span>
              <span className="level">{row.level}</span>
              <ChevronRight size={17} />
            </button>
          ))}
          {!filtered.length && <p>No matching exercises. Try another chord or clear the search.</p>}
        </div>
      </dialog>
    </>
  )
}

export function TeachingNote({ row, restore }) {
  if (!row) return null
  return (
    <details className="teaching" key={row.id}>
      <summary>
        <BookOpen size={16} />
        <span>{row.objective}</span>
        <ChevronRight size={18} />
      </summary>
      <div>
        <p>{row.instruction}</p>
        <p>
          <strong>Before you start</strong> · {row.prerequisite}
        </p>
        <p>
          {row.level} · {row.instruments.join(', ')} · Awaiting teacher review
        </p>
        <button onClick={() => restore(preset(row))}>
          Load original exercise · {row.document.exercise.id}
        </button>
      </div>
    </details>
  )
}

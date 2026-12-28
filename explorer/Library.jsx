import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react'
import { catalogue } from '../catalogue/index.js'
import { families, library } from './discover.js'
import { pretty } from './model.js'
import './library.css'

const counts = Object.fromEntries(Object.keys(families).map(id => [id, catalogue.filter(row => row.id.startsWith(id)).length]))
const chords = [...new Set(catalogue.flatMap((row) => row.contains))].sort()
const blank = { query: '', family: '', chord: '', scope: 'contains' }

export function Library({ current, select }) {
  const dialog = useRef(null)
  const results = useRef(null)
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState(blank)
  const { total, groups } = useMemo(() => open ? library(filter) : { total: 0, groups: [] }, [open, filter])
  const set = patch => {
    setFilter({ ...filter, ...patch })
    results.current.scrollTop = 0
  }
  useEffect(() => {
    if (open) dialog.current.showModal()
  }, [open])
  useEffect(() => {
    const close = () => dialog.current.close()
    addEventListener('popstate', close)
    return () => removeEventListener('popstate', close)
  }, [])

  const item = row => (
    <button key={row.id} aria-current={row.id === current ? 'page' : undefined}
      onClick={() => {
        dialog.current.close()
        select(row)
      }}>
      <strong>{row.name}</strong>
      <span className="level">{row.level}</span>
      <ChevronRight size={18} />
    </button>
  )
  return (
    <>
      <button className="browse" onClick={() => setOpen(true)}>Browse all</button>
      <dialog ref={dialog} className="library" aria-labelledby="library-title" onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}>
        <div className="library-body">
          <div className="library-top">
            <h2 id="library-title">All patterns</h2>
            <button className="close" aria-label="Close library" onClick={() => dialog.current.close()}><X /></button>
            <label className="search">
              <Search size={20} />
              <input type="search" aria-label="Search patterns" placeholder="Try “boogie” or “Mozart”"
                value={filter.query} onChange={(e) => set({ query: e.target.value })} />
            </label>
            <select aria-label="Family" value={filter.family} onChange={(e) => set({ family: e.target.value })}>
              <option value="">Every family</option>
              {Object.entries(families).map(([id, name]) => <option key={id} value={id}>{name} ({counts[id]})</option>)}
            </select>
            <details className="by-chord">
              <summary>Find by chord <ChevronDown size={18} /></summary>
              <div>
                <select aria-label="Chord relationship" value={filter.scope} onChange={(e) => set({ scope: e.target.value })}>
                  <option value="contains">Contains</option>
                  <option value="focus">Practises</option>
                </select>
                <select aria-label="Reference chord" value={filter.chord} onChange={(e) => set({ chord: e.target.value })}>
                  <option value="">Any chord</option>
                  {chords.map((c) => <option key={c} value={c}>{pretty(c)}</option>)}
                </select>
              </div>
            </details>
            <p className="found">
              <span role="status">{total} {total === 1 ? 'pattern' : 'patterns'}</span>
              {Object.keys(blank).some(key => filter[key] !== blank[key]) &&
                <button onClick={() => set(blank)}>Clear filters</button>}
            </p>
          </div>
          <div className="results" ref={results}>
            {groups.map(({ id, name, stories }) => <section key={id} aria-labelledby={'family-' + id}>
              <h3 id={'family-' + id}>{name}</h3>
              {stories.map(({ story, patterns }) => <div className="result-story" key={story?.id ?? 'other'}>
                {story && (story.patterns.length > 1 || story.title !== patterns[0].name) && <h4>{story.title}</h4>}
                {!story && stories.length > 1 && <h4>More patterns</h4>}
                {patterns.map(item)}
              </div>)}
            </section>)}
            {!total && open && <p className="nothing">Nothing matches. Try a shorter word, or clear the filters.</p>}
          </div>
        </div>
      </dialog>
    </>
  )
}

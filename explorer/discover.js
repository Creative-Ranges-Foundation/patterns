import written from '../catalogue/stories.json' with { type: 'json' }
import { catalogue, catalogueAliases } from '../catalogue/index.js'
import { isUnpitched } from '../src/fretted.js'
import { choices, entries, isMinor, keysFor, normalize, otherName, preset, pretty, qualities, scales } from './model.js'

export const stories = written
export const families = {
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
  P21: 'Bowed strings',
  P22: 'Rhythm',
  P23: 'Rudiments',
  P24: 'Musicianship and ear training',
}
const rows = new Map(catalogue.map(row => [row.id, row]))
const familyOf = row => row.id.slice(0, 3)
const ownersOf = list => new Map(list.flatMap(story => story.patterns.map(id => [id, story])))
const owners = ownersOf(stories)
export const storyOf = (row, list) => (list ? ownersOf(list) : owners).get(row.id)

// Pick a story first, then one of its patterns, so a family of 60 is no likelier than a family of 3.
// At most half the stories count as recent, which always leaves something new to land on.
export function surprise(row, recent = [], { list = stories, random = Math.random } = {}) {
  const pick = items => items[Math.floor(random() * items.length)]
  const here = storyOf(row, list)
  const others = list.filter(story => story !== here)
  const seen = recent.filter(id => id !== here?.id).slice(0, Math.min(24, Math.floor(others.length / 2)))
  const fresh = others.filter(story => !seen.includes(story.id))
  const id = pick(fresh.length ? pick(fresh).patterns : here?.patterns.filter(id => id !== row.id) ?? [])
  return rows.get(id) ?? null
}
export function remember(recent, row, list) {
  const id = storyOf(row, list)?.id
  return id ? [id, ...recent.filter(other => other !== id)].slice(0, 25) : recent
}

// A rhythm has a sounding pitch, but no key. Its pitch lives with the other options.
export function hasKey(s) {
  const { task, sticking, pulse, fixedKey } = choices(s)
  return !task && !sticking && !pulse && !fixedKey
}
export function stepKey(s, by) {
  const keys = keysFor(s)
  return keys[(keys.indexOf(s.key) + by + keys.length) % keys.length]
}
function mode(s) {
  const { chord, tonic, progression, pitchedScore } = choices(s)
  if (chord) return qualities[s.chord][0]
  if (tonic) return ''
  if (!progression && !pitchedScore) return scales[s.scale]
  if (isMinor(s)) return 'minor'
  // Blues, modal and chromatic studies can use a major key signature without being in a major key.
  const { contains, document: { exercise } } = entries[s.pattern]
  const home = exercise.tonic.slice(0, -1)
  return [home, home + 'maj7', home + '6'].some(name => contains.includes(name)) ? 'major' : ''
}
export function keyName(s) {
  const other = otherName(s.key)
  return { name: [pretty(s.key), mode(s).toLowerCase()].filter(Boolean).join(' '), other: other && pretty(other) }
}

export function related(row, list) {
  const story = storyOf(row, list)
  if (!story || story.patterns.length < 2) return null
  const at = story.patterns.indexOf(row.id)
  return { position: at + 1, total: story.patterns.length,
    previous: rows.get(story.patterns[at - 1]), next: rows.get(story.patterns[at + 1]) }
}
// A key the learner chose follows them to the next pattern when that pattern can move.
export function open(row, key) {
  const settings = preset(row)
  return key && hasKey(settings) ? normalize({ ...settings, key }) : settings
}

// Listening tasks keep their story back until the answer is out.
export function storyFor(row, { revealed = false, list } = {}) {
  if (row.document.exercise.task && !revealed) return null
  const story = storyOf(row, list)
  return story ? { ...story, difference: story.differences?.[row.id] } : null
}

const words = text => text.toLowerCase().replaceAll('’', "'")
const patternText = new Map(catalogue.map(row => [row.id, words([row.id, row.name, row.level, row.document.exercise.title,
  ...row.aliases, ...row.instruments, families[familyOf(row)],
  ...catalogueAliases.filter(alias => alias.target === row.id).flatMap(alias => [alias.id, alias.name])].join(' '))]))
const storyText = story => words([story.title, story.what, story.why, story.who, story.when, story.where,
  ...(story.hear ?? []).flatMap(piece => [piece.work, piece.by, piece.note])].filter(Boolean).join(' '))

// Families in order, each holding its stories. A story sits where its first pattern does.
// Choosing a family shows that family's patterns only, wherever their story lives.
export function library({ query = '', family = '', chord = '', scope = 'contains' } = {}, list = stories) {
  const terms = words(query).split(/\s+/).filter(Boolean)
  const map = ownersOf(list)
  const texts = new Map(list.map(story => [story, storyText(story)]))
  const found = catalogue.filter(row => (!family || familyOf(row) === family) && (!chord || row[scope].includes(chord)) &&
    terms.every(term => patternText.get(row.id).includes(term) || texts.get(map.get(row.id))?.includes(term)))
  const shown = new Set(found.map(row => row.id))
  const groups = Object.entries(families).map(([id, name]) => ({ id, name, stories: [] }))
  const group = row => groups.find(({ id }) => id === (family || familyOf(row)))
  for (const story of list) {
    const patterns = story.patterns.filter(id => shown.has(id)).map(id => rows.get(id))
    if (patterns.length) group(rows.get(story.patterns[0])).stories.push({ story, patterns })
  }
  for (const target of groups) {
    const patterns = found.filter(row => !map.has(row.id) && group(row) === target)
    if (patterns.length) target.stories.push({ story: null, patterns })
  }
  return { total: found.length, groups: groups.filter(({ stories }) => stories.length) }
}

// Storage can be missing or blocked. The page then works without remembering.
const place = 'pattern-explorer'
export function load(storage) {
  let saved
  try {
    saved = JSON.parse((storage ?? localStorage).getItem(place))
  } catch { /* Nothing readable is saved. */ }
  return {
    score: saved?.score !== false,
    tiles: saved?.tiles !== false,
    recent: Array.isArray(saved?.recent) ? saved.recent.filter(id => typeof id === 'string') : [],
  }
}
export function save(state, storage) {
  try {
    (storage ?? localStorage).setItem(place, JSON.stringify(state))
  } catch { /* Private browsing can refuse writes. */ }
}

// Where each sound falls in time and pitch, as fractions, for the drawing beside the title.
export function shape(score) {
  const events = score.parts?.flatMap(part => part.events) ?? score.events
  const lane = score.voices ? event => -score.voices.indexOf(event.voice)
    : score.instrument === 'snare' ? event => event.hand === 'R' ? 1 : 0 : null
  const marks = events.flatMap(event => {
    const heights = lane ? (event.rest || (!score.voices && !event.hand) ? [] : [lane(event)])
      : event.pitches.length ? event.pitches.map(({ midi }) => midi)
        : isUnpitched(event.technique) || event.percussionCue ? [null] : []
    return heights.map(height => ({ onset: event.onset, duration: event.duration, height }))
  })
  const end = Math.max(...events.map(event => event.onset + event.duration))
  const heights = marks.map(mark => mark.height).filter(height => height !== null)
  const low = Math.min(...heights)
  const span = Math.max(...heights) - low || 1
  // Muted strums and taps have no pitch, so they sit along the bottom.
  return marks.map(({ onset, duration, height }) => ({ onset, duration, x: onset / end, width: duration / end,
    y: height === null ? 1 : 1 - (height - low) / span }))
}

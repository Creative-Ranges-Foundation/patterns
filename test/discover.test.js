import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../catalogue/index.js'
import { generateTask } from '../src/index.js'
import { build, entries, keysFor, linkedSettings, normalize, preset } from '../explorer/model.js'
import { hasKey, keyName, library, load, open, related, remember, save, shape, stepKey, stories, storyFor, storyOf,
  surprise } from '../explorer/discover.js'
import { storyProblems, wordCount } from '../scripts/stories.js'
// A fixed sample, so editing the real stories never breaks these tests.
import sample from './stories-sample.json' with { type: 'json' }

const row = id => catalogue.find(row => row.id === id)
// A small repeatable generator, so a failure can be run again.
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}
const list = [
  { id: 'big', patterns: catalogue.filter(row => row.id.startsWith('P23-')).map(row => row.id) },
  { id: 'pair', patterns: ['P02-005', 'P02-006'] },
  ...['P01-001', 'P06-001', 'P22-058', 'P18-001', 'P24-031', 'P15-011', 'P14-042', 'P09-014']
    .map(id => ({ id: id.toLowerCase(), patterns: [id] })),
]

test('Try me weighs every story equally, whatever its size', () => {
  const random = seeded(7)
  const counts = {}
  const turns = 18000
  for (let i = 0; i < turns; i++) {
    const id = storyOf(surprise(row('P01-001'), [], { list, random }), list).id
    counts[id] = (counts[id] ?? 0) + 1
  }
  assert.equal(counts['p01-001'], undefined)
  const expected = turns / (list.length - 1)
  for (const story of list.slice(0, 2).concat(list.slice(3)))
    assert.ok(Math.abs(counts[story.id] - expected) < expected * 0.12, story.id + ' ' + counts[story.id])
})

test('Try me reaches every pattern in a story', () => {
  const random = seeded(3)
  const found = new Set()
  for (let i = 0; i < 6000; i++) found.add(surprise(row('P01-001'), [], { list, random }).id)
  assert.ok(list[0].patterns.every(id => found.has(id)))
})

test('Try me never repeats the current pattern or a recent story', () => {
  const random = seeded(11)
  let current = row('P06-001')
  let recent = remember([], current, list)
  for (let i = 0; i < 2000; i++) {
    const next = surprise(current, recent, { list, random })
    const story = storyOf(next, list).id
    assert.notEqual(next, current)
    assert.ok(!recent.slice(0, 5).includes(story), story)
    recent = remember(recent, next, list)
    current = next
  }
  assert.ok(recent.length <= 25)
})

test('Try me copes with few stories, a pattern without one and stale history', () => {
  const random = seeded(5)
  assert.equal(surprise(row('P02-005'), ['pair'], { list: [list[1]], random }).id, 'P02-006')
  assert.equal(surprise(row('P01-001'), [], { list: [list[2]], random }), null)
  assert.equal(surprise(row('P01-001'), [], { list: [], random }), null)
  assert.ok(surprise(row('P03-002'), ['gone', 'also-gone'], { list, random }))
  const two = [list[1], list[3]]
  for (let i = 0; i < 20; i++)
    assert.equal(surprise(row('P02-005'), ['pair', 'p06-001'], { list: two, random }).id, 'P06-001')
  assert.deepEqual(remember(['pair'], row('P03-002'), list), ['pair'])
  assert.deepEqual(remember(['pair', 'big'], row('P23-001'), list), ['big', 'pair'])
})

test('the key steps through twelve semitones and wraps both ways', () => {
  const walk = (settings, by) => Array.from({ length: 12 }, () => {
    settings = normalize({ ...settings, key: stepKey(settings, by) })
    return settings.key
  })
  const major = preset(row('P06-001'))
  assert.deepEqual(walk(major, 1), ['Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B', 'C'])
  assert.deepEqual(walk(major, -1), ['B', 'Bb', 'A', 'Ab', 'G', 'F#', 'F', 'E', 'Eb', 'D', 'Db', 'C'])
  const minor = preset(row('P02-005'))
  assert.deepEqual(walk(minor, 1), ['Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B', 'C', 'C#', 'D'])
})

test('key names follow the score and give black keys their other name', () => {
  const name = (id, key) => keyName(normalize({ ...preset(row(id)), key }))
  assert.deepEqual(name('P06-001', 'Db'), { name: 'D♭ major', other: 'C♯' })
  assert.deepEqual(name('P06-001', 'F#'), { name: 'F♯ major', other: 'G♭' })
  assert.deepEqual(name('P06-001', 'C'), { name: 'C major', other: undefined })
  assert.deepEqual(name('P06-001', 'B'), { name: 'B major', other: undefined })
  assert.deepEqual(name('P02-005', 'Db'), { name: 'C♯ minor', other: 'D♭' })
  assert.deepEqual(name('P15-008', 'Bb'), { name: 'B♭ major', other: 'A♯' })
  assert.equal(name('P01-027', 'C').name, 'C minor')
  // Neither of these is in a major key, whatever its key signature says.
  assert.equal(name('P13-017', 'C').name, 'C')
  assert.equal(name('P09-014', 'C').name, 'C')
  for (const item of catalogue) {
    const settings = preset(item)
    if (!hasKey(settings)) continue
    const { score } = build(settings)
    assert.ok(keyName(settings).name.startsWith(score.root.name.replace(/b$/, '♭').replace('#', '♯')), item.id)
  }
})

test('stepping the key keeps every other setting', () => {
  const settings = normalize({ ...preset(row('P06-001')), tempo: 95, rhythm: 'eighth', scale: 'dorian', reverse: true, block: true })
  assert.deepEqual(normalize({ ...settings, key: stepKey(settings, 1) }), { ...settings, key: 'Db' })
})

test('only patterns that can change key offer it', () => {
  for (const id of ['P23-016', 'P22-058', 'P22-001', 'P18-001', 'P24-031', 'P21-001', 'P20-001'])
    assert.equal(hasKey(preset(row(id))), false, id)
  for (const id of ['P02-005', 'P06-001', 'P15-008', 'P14-029', 'P09-020']) assert.equal(hasKey(preset(row(id))), true, id)
  for (const item of catalogue) if (hasKey(preset(item))) assert.equal(keysFor(preset(item)).length, 12, item.id)
})

test('related patterns step in story order and carry a chosen key', () => {
  const first = related(row('P02-005'), sample)
  assert.deepEqual([first.position, first.total, first.previous, first.next.id], [1, 3, undefined, 'P02-006'])
  const last = related(row('P15-008'), sample)
  assert.deepEqual([last.position, last.previous.id, last.next], [3, 'P02-006', undefined])
  assert.equal(related(row('P22-058'), sample), null)
  assert.equal(related(row('P01-001'), sample), null)
  assert.equal(open(row('P15-008'), 'G').key, 'G')
  assert.equal(open(row('P02-005'), 'Db').key, 'C#')
  assert.deepEqual(open(row('P02-006'), null), preset(row('P02-006')))
  assert.deepEqual(open(row('P18-001'), 'G'), preset(row('P18-001')))
  assert.deepEqual(open(row('P23-016'), 'G'), preset(row('P23-016')))
})

test('toggles are remembered, and blocked or broken storage is harmless', () => {
  const store = new Map()
  const storage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
  assert.deepEqual(load(storage), { score: true, tiles: true, recent: [] })
  save({ score: false, tiles: true, recent: ['pair'] }, storage)
  assert.deepEqual(load(storage), { score: false, tiles: true, recent: ['pair'] })
  for (const broken of ['{', 'null', '7', '{"recent":"pair","score":1}']) {
    const { recent, score, tiles } = load({ getItem: () => broken })
    assert.deepEqual([recent, score, tiles], [[], true, true])
  }
  const refuses = () => {
    throw new Error('Blocked')
  }
  assert.deepEqual(load({ getItem: refuses }), { score: true, tiles: true, recent: [] })
  assert.doesNotThrow(() => save({}, { setItem: refuses }))
})

test('old links open the pattern and settings they always did', () => {
  assert.deepEqual(linkedSettings({ pattern: 'alberti', key: 'D', scale: 'major', chord: 'minor', rhythm: 'rests',
    tempo: '85', block: 'false', reverse: 'true' }), { unknown: false, settings: { pattern: 'alberti', key: 'D',
    scale: 'major', chord: 'minor', rhythm: 'rests', tempo: 85, block: false, reverse: true } })
  assert.equal(linkedSettings({ pattern: 'ratio-5-against-4' }).settings.pattern, 'p22-058')
  assert.equal(linkedSettings({ pattern: 'P11-009' }).settings.pattern, 'dominant')
  assert.equal(linkedSettings({ pattern: 'no-such-pattern' }).unknown, true)
  assert.equal(linkedSettings({}).settings.pattern, 'triads')
})

test('listening tasks hold back the story and any answer until Reveal', () => {
  for (const item of catalogue.filter(row => row.document.exercise.task)) {
    const { task } = item.document.exercise
    const told = { id: 'told', title: 'Told', patterns: [item.id], what: 'The answer', differences: {} }
    assert.equal(storyFor(item, { list: [told] }), null, item.id)
    assert.equal(storyFor(item, { list: [told], revealed: true }).what, 'The answer')
    // How to practise stays on screen before Reveal, so it can name all of the choices or none of them.
    const practice = [item.prerequisite, item.instruction, item.objective].join(' ')
    for (let i = 0; i <= task.variants.length; i++) {
      const { answer, choices } = generateTask(item.document, i)
      assert.ok(!practice.includes(answer.text), item.id)
      if (!choices || !practice.toLowerCase().includes(answer.choice.toLowerCase())) continue
      if (/^(?:[A-G][b#]?|[iv]+°?)$/i.test(answer.choice)) continue
      assert.ok(choices.filter(choice => practice.toLowerCase().includes(choice.toLowerCase())).length > 1,
        item.id + ' ' + answer.choice)
    }
  }
  assert.equal(storyFor(row('P02-006'), { list: sample }).difference, sample.find(story => story.id === 'alberti-bass').differences['P02-006'])
  assert.equal(storyFor(row('P02-005'), { list: sample }).difference, undefined)
  assert.equal(storyFor(row('P01-001'), { list: sample }), null)
})

test('the index groups by family and story, and searches story text', () => {
  const ids = result => result.groups.flatMap(group => group.stories.flatMap(({ patterns }) => patterns.map(row => row.id)))
  const find = filter => library(filter, sample)
  const all = find()
  assert.equal(all.total, catalogue.length)
  assert.equal(new Set(ids(all)).size, catalogue.length)
  assert.equal(ids(all).length, catalogue.length)
  assert.deepEqual(all.groups.map(group => group.id), Array.from({ length: 24 }, (_, i) => 'P' + String(i + 1).padStart(2, '0')))
  const alberti = all.groups.find(group => group.id === 'P02').stories[0]
  assert.deepEqual([alberti.story.id, ...alberti.patterns.map(row => row.id)], ['alberti-bass', 'P02-005', 'P02-006', 'P15-008'])
  assert.deepEqual(ids(find({ query: 'mozart' })), ['P02-005', 'P02-006', 'P15-008'])
  assert.deepEqual(ids(find({ query: "pinetop's" })), ['P15-011', 'P14-029'])
  assert.deepEqual(ids(find({ query: 'p22-014' })), ['P22-014'])
  assert.equal(find({ query: 'zzz' }).total, 0)
  const keyboard = find({ family: 'P15' })
  assert.deepEqual([keyboard.total, keyboard.groups.map(group => group.id)], [40, ['P15']])
  assert.ok(ids(keyboard).includes('P15-008') && !ids(keyboard).includes('P02-005'))
  const focus = ids(find({ chord: 'Dm', scope: 'focus' }))
  assert.ok(focus.includes('P02-005') && !focus.includes('P06-001'))
  assert.ok(ids(find({ chord: 'Dm' })).includes('P06-001'))
})

test('every story in the catalogue can be opened, found and stepped through', () => {
  const { groups } = library()
  for (const story of stories) {
    const shown = groups.flatMap(group => group.stories).filter(item => item.story === story)
    assert.deepEqual(shown.map(({ patterns }) => patterns.map(row => row.id)), [story.patterns], story.id)
    for (const [i, id] of story.patterns.entries()) {
      assert.equal(storyOf(row(id)), story)
      if (story.patterns.length > 1) assert.equal(related(row(id)).position, i + 1)
    }
  }
})

test('the drawing stays inside its frame for every playable pattern', () => {
  for (const item of catalogue.filter(row => !row.document.exercise.task)) {
    const marks = shape(build(preset(item)).score)
    assert.ok(marks.length, item.id)
    assert.ok(marks.every(({ x, width, y }) => x >= 0 && width > 0 && x + width <= 1 + 1e-9 && y >= 0 && y <= 1), item.id)
  }
})

test('story checks accept the catalogue and name each kind of mistake', () => {
  assert.deepEqual(storyProblems(stories, catalogue), [])
  assert.deepEqual(storyProblems(sample, catalogue), [])
  const [good] = sample
  const problem = change => storyProblems([{ ...structuredClone(good), ...change }], catalogue).join('\n')
  const { 'P15-008': _, ...missing } = good.differences
  const cases = [
    [{ id: 'Not A Slug' }, /pattern/],
    [{ why: undefined }, /why/],
    [{ what: ' ' }, /what/],
    [{ status: 'approved' }, /status/],
    [{ extra: true }, /extra/],
    [{ patterns: [...good.patterns, 'P99-001'] }, /P99-001 is not a catalogue pattern/],
    [{ patterns: ['P02-009'], differences: {} }, /P02-009 is not a catalogue pattern/],
    [{ patterns: ['P02-005', 'P02-005'] }, /duplicate/],
    [{ patterns: [] }, /fewer than 1/],
    [{ differences: missing }, /P15-008 needs a difference/],
    [{ differences: { ...good.differences, 'P02-005': 'Same.' } }, /P02-005 should not have a difference/],
    [{ sources: [] }, /who needs a source\n.*hear needs a source/],
    [{ sources: [{ ...good.sources[0], url: 'http://example.org/a' }] }, /url/],
    [{ sources: [{ ...good.sources[0], supports: ['why', 'hear'] }] }, /who needs a source/],
    [{ what: 'Short.', why: 'Short.', where: 'Short.', when: 'Short.' }, /words, not 50 to 110/],
    [{ what: 'word '.repeat(120).trim() }, /words, not 50 to 110/],
    [{ hear: [{ by: 'Mozart' }] }, /work/],
  ]
  for (const [change, pattern] of cases) assert.match(problem(change), pattern)
  assert.match(storyProblems([good, good], catalogue).join('\n'), /used twice[\s\S]*already belongs to alberti-bass/)
  assert.match(storyProblems([good], catalogue, { complete: true }).join('\n'), /801 patterns have no story/)
  assert.ok(wordCount(good) >= 50)
})

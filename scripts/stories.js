import assert from 'node:assert/strict'
import Ajv from 'ajv'

const text = { type: 'string', pattern: '^\\S(?:[\\s\\S]*\\S)?$' }
const id = { type: 'string', pattern: '^P[0-9]{2}-[0-9]{3}$' }
const fields = ['what', 'why', 'who', 'when', 'where', 'hear']
const object = (required, properties) => ({ type: 'object', required, properties, additionalProperties: false })
const validate = new Ajv({ allErrors: true }).compile({ type: 'array', items: object(
  ['id', 'title', 'patterns', 'what', 'why', 'where', 'status'],
  {
    id: { type: 'string', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' },
    title: { ...text, maxLength: 60 },
    patterns: { type: 'array', minItems: 1, uniqueItems: true, items: id },
    what: text, why: text, who: text, when: text, where: text,
    hear: { type: 'array', minItems: 1, items: object(['work', 'by'], { work: text, by: text, note: text }) },
    differences: { type: 'object', propertyNames: id, additionalProperties: { ...text, maxLength: 140 } },
    sources: { type: 'array', items: object(['title', 'url', 'supports'], {
      title: text,
      url: { type: 'string', pattern: '^https://[^\\s/]+\\.[^\\s]+$' },
      supports: { type: 'array', minItems: 1, uniqueItems: true, items: { enum: fields } },
    }) },
    status: { enum: ['awaiting-teacher', 'approved'] },
  },
) })

export const wordCount = story => [story.what, story.why, story.who, story.when, story.where,
  ...(story.hear ?? []).flatMap(({ work, by, note }) => [work, by, note])]
  .filter(Boolean).join(' ').split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length

// Every problem at once, so a batch of stories can be fixed in one pass.
export function storyProblems(stories, records, { complete = false } = {}) {
  if (!validate(stories)) return validate.errors.map(({ instancePath, message, params }) => {
    const story = stories?.[instancePath.split('/')[1]]
    return `${story?.id ?? 'stories'} ${instancePath} ${message}${params.additionalProperty ? ' ' + params.additionalProperty : ''}`
  })
  const problems = []
  const known = new Set(records.map(row => row.id))
  const names = new Set()
  const owner = new Map()
  for (const story of stories) {
    const fail = message => problems.push(story.id + ' ' + message)
    if (names.has(story.id)) fail('is used twice')
    names.add(story.id)
    for (const pattern of story.patterns) {
      if (!known.has(pattern)) fail(pattern + ' is not a catalogue pattern')
      else if (owner.has(pattern)) fail(pattern + ' already belongs to ' + owner.get(pattern))
      else owner.set(pattern, story.id)
    }
    const compared = Object.keys(story.differences ?? {})
    for (const pattern of story.patterns.slice(1))
      if (!compared.includes(pattern)) fail(pattern + ' needs a difference')
    for (const pattern of compared)
      if (!story.patterns.slice(1).includes(pattern)) fail(pattern + ' should not have a difference')
    const supported = new Set(story.sources?.flatMap(source => source.supports))
    for (const field of ['who', 'hear'])
      if (story[field] && !supported.has(field)) fail(field + ' needs a source')
    for (const field of supported) if (!story[field]) fail('has a source for a missing ' + field)
    const words = wordCount(story)
    if (words < 50 || words > 110) fail(`has ${words} words, not 50 to 110`)
  }
  const missing = complete ? records.filter(({ id }) => !owner.has(id)).map(({ id }) => id).sort() : []
  if (missing.length) problems.push(`${missing.length} patterns have no story: ${missing.join(' ')}`)
  return problems
}

export function checkStories(stories, records, options) {
  const problems = storyProblems(stories, records, options)
  assert.ok(!problems.length, problems.length + ' story problems\n' + problems.join('\n'))
}

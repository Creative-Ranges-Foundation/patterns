import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { catalogue } from '../catalogue/index.js'
import stories from '../catalogue/stories.json' with { type: 'json' }
import { families, hasKey } from '../explorer/discover.js'
import { keysFor, preset } from '../explorer/model.js'
import { generate, tiles, UnsupportedTilesError } from '../src/index.js'
import { withKey } from '../player/build.js'

export function exportLibrary(revision, rows = catalogue, storyList = stories) {
  const storyByPattern = new Map()
  for (const story of storyList) {
    if (story.status !== 'approved') continue
    const { patterns, differences, what, why, where, who, when, hear, sources } = story
    for (const id of patterns) {
      storyByPattern.set(id, { what, why, where, who, when, hear, sources,
        difference: differences?.[id], status: story.status })
    }
  }
  const patterns = rows.filter(row => row.status === 'approved').map(row => {
    const { id, name: title, instruments, level, document } = row
    const settings = preset(row)
    const score = generate(document)
    const keys = hasKey(settings) ? keysFor(settings).filter(key => {
      try {
        generate(withKey(document, key))
        return true
      } catch {
        return false
      }
    }) : []
    let nativeTiles = false
    if (!document.exercise.task) {
      try {
        nativeTiles = Boolean(tiles(score))
      } catch (error) {
        if (!(error instanceof UnsupportedTilesError)) throw error
      }
    }
    const bpm = document.exercise.bpm
    const controls = { keys, tempo: { min: Math.min(40, bpm), max: Math.max(180, bpm), default: bpm }, tiles: nativeTiles }
    return { id, title, family: families[id.slice(0, 3)], instruments, level, document, controls,
      story: storyByPattern.get(id) ?? null }
  }).sort((first, second) => first.id.localeCompare(second.id, 'en'))
  return { version: 1, revision, patterns }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  const destination = process.argv[2] ?? 'out/library.json'
  mkdirSync(dirname(destination), { recursive: true })
  const library = exportLibrary(revision)
  writeFileSync(destination, JSON.stringify(library, null, 2) + '\n')
  console.log('Wrote', library.patterns.length, 'approved patterns to', destination)
}

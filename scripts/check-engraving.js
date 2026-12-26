import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import create from '../node_modules/pepperscore/dist/verovio/verovio-module.mjs'
import { VerovioToolkit } from '../node_modules/pepperscore/dist/verovio/verovio.mjs'
import { catalogue } from '../catalogue/index.js'
import { build, keysFor, preset } from '../explorer/model.js'
import { generate, generateTask, musicXML } from '../src/index.js'

const toolkit = new VerovioToolkit(await create())
toolkit.setOptions({
  breaks: 'auto', pageWidth: 2500, adjustPageHeight: true,
  spacingLinear: 0.46, spacingNonLinear: 0.7, leftMarginAccid: 2,
  svgBoundingBoxes: true,
})

function boxes(svg) {
  return [...svg.matchAll(/<g id="bbox-([^"]+)" class="(note|accid|stem|harm|text|beam|slur) bounding-box">\s*<rect x="(-?\d+)" y="(-?\d+)" height="(\d+)" width="(\d+)"/g)]
    .filter(([, , , , , height, width]) => Number(height) && Number(width))
    .map(([, id, type, x, y, h, w]) => ({
      id, type, left: +x, top: +y, right: +x + +w, bottom: +y + +h,
    }))
}

function intersection(a, b) {
  const x = Math.max(a.left, b.left)
  const y = Math.max(a.top, b.top)
  const width = Math.min(a.right, b.right) - x
  const height = Math.min(a.bottom, b.bottom) - y
  if (width > 0 && height > 0) return [x, y, width, height]
}

function collisionCandidates(geometry) {
  const candidates = []
  for (const [i, a] of geometry.entries()) {
    if (!['accid', 'harm', 'text'].includes(a.type)) continue
    for (const [j, b] of geometry.entries()) {
      if (a.type === b.type && j <= i) continue
      if (a.type === 'accid' && !['note', 'stem', 'accid'].includes(b.type)) continue
      if (a.type === 'harm' && b.type !== 'harm') continue
      if (a.type === 'text' && !['text', 'stem', 'beam', 'slur', 'note'].includes(b.type)) continue
      const area = intersection(a, b)
      if (area) candidates.push({ a, b, area })
    }
  }
  return candidates
}

// Bravura's stacked accidentals can interlock at the empty corners of their
// bounding boxes. Refine those candidate intersections against the drawn ink.
async function inkCollisions(page, svg, candidates) {
  return page.evaluate(async ({ svg, candidates }) => {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    const defs = doc.querySelector('defs').outerHTML
    const ns = 'http://www.w3.org/2000/svg'
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    const collisions = []
    function textFragment(group) {
      const text = group.closest('text').cloneNode(false)
      text.append(group.cloneNode(true))
      return text.outerHTML
    }
    async function mask(box, area) {
      const group = doc.getElementById(box.id)
      const selector = { note: '.notehead', accid: 'use', stem: 'path', harm: 'text', beam: 'polygon', slur: 'path' }[box.type]
      const content = box.type === 'text'
        ? textFragment(group)
        : [...group.querySelectorAll(selector)].map(element => element.outerHTML).join('')
      if (!content) throw new Error('Missing geometry for ' + box.type + ' ' + box.id)
      const img = new Image()
      const fragment = `<svg xmlns="${ns}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${area[2]}" height="${area[3]}" viewBox="${area.join(' ')}">${defs}${content}</svg>`
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fragment)
      await img.decode()
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(img, 0, 0)
      return context.getImageData(0, 0, canvas.width, canvas.height).data
    }
    for (const { a, b, area } of candidates) {
      if (a.type === 'text' && b.type === 'text' &&
          doc.getElementById(a.id).closest('text') === doc.getElementById(b.id).closest('text')) continue
      canvas.width = area[2]
      canvas.height = area[3]
      const first = await mask(a, area)
      const second = await mask(b, area)
      if (first.some((alpha, index) => index % 4 === 3 && alpha > 100 && second[index] > 100))
        collisions.push([a.type, b.type, area])
    }
    return collisions
  }, { svg, candidates })
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
const page = await browser.newPage()
const collisions = []
let rendered = 0
let accidentals = 0
let candidates = 0
try {
  const [start, end] = (process.env.ENGRAVING_RANGE ?? '1-' + catalogue.length).split('-').map(Number)
  for (const row of catalogue.slice(start - 1, end)) {
    const { pattern, exercise } = row.document
    if (process.env.ENGRAVING_FAMILY && !row.id.startsWith(process.env.ENGRAVING_FAMILY)) continue
    const state = preset(row)
    const task = exercise.task
    const extraKeys = !task && pattern.operation === 'score' ? keysFor(state).filter(key => key !== state.key) : []
    const keys = [null, ...['D', 'Bb', ...extraKeys].filter(key => extraKeys.includes(key)).filter((key, i, list) =>
      list.indexOf(key) === i).slice(0, 2)]
    const instruments = process.env.ENGRAVING_VARIANTS && state.instrument
      ? pattern.instrument === 'voice' ? ['high', 'low'] : row.instruments
      : [undefined]
    const directions = pattern.reverseReason || task?.reverseReason ? [false] : [false, true]
    const variants = Array.from({ length: (task?.variants.length ?? 0) + 1 }, (_, i) => i)
    for (const key of keys) for (const instrument of instruments) for (const reverse of directions) for (const variant of variants) {
      const label = [row.id, task ? 'attempt ' + (variant + 1) : key ?? state.key, instrument, reverse ? 'reverse' : 'forward'].filter(Boolean).join(' ')
      const input = { ...row.document, exercise: { ...exercise, reverse } }
      const score = task ? generateTask(input, variant).answer.score : key || instrument ? build({ ...state, key: key ?? state.key, ...(instrument && { instrument }), reverse }).score :
        generate(input)
      const xml = musicXML(score)
      assert.ok(toolkit.loadData(xml), label)
      let drawn = 0
      for (let number = 1; number <= toolkit.getPageCount(); number++) {
        const svg = toolkit.renderToSVG(number)
        const geometry = boxes(svg)
        drawn += geometry.filter(box => box.type === 'accid').length
        const pairs = collisionCandidates(geometry)
        candidates += pairs.length
        if (!pairs.length) continue
        for (const [a, b, area] of await inkCollisions(page, svg, pairs))
          collisions.push(`${label} page ${number} ${a}/${b} at ${area.slice(0, 2).join(',')}`)
      }
      assert.equal(drawn, (xml.match(/<accidental>/g) ?? []).length, label)
      accidentals += drawn
      rendered++
    }
  }
} finally {
  await browser.close()
}
console.log({ rendered, accidentals, candidateIntersections: candidates, collisions: collisions.length })
if (collisions.length) {
  console.error(collisions.join('\n'))
  process.exitCode = 1
}

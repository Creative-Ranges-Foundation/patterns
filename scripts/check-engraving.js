import assert from 'node:assert/strict'
import create from '../node_modules/pepperscore/dist/verovio/verovio-module.mjs'
import { VerovioToolkit } from '../node_modules/pepperscore/dist/verovio/verovio.mjs'
import { catalogue } from '../catalogue/index.js'
import { generate, musicXML } from '../src/index.js'

const toolkit = new VerovioToolkit(await create())
toolkit.setOptions({
  breaks: 'auto', pageWidth: 2500, adjustPageHeight: true,
  spacingLinear: 0.46, spacingNonLinear: 0.7, leftMarginAccid: 2,
  svgBoundingBoxes: true,
})

function boxes(svg) {
  return [...svg.matchAll(/<g id="bbox-([^"]+)" class="(note|accid|stem|harm) bounding-box">\s*<rect x="(-?\d+)" y="(-?\d+)" height="(\d+)" width="(\d+)"/g)]
    .map(([, id, type, x, y, h, w]) => ({
      id, type, left: +x, top: +y, right: +x + +w, bottom: +y + +h,
    })).filter(box => box.right > box.left && box.bottom > box.top)
}

function overlaps(a, b) {
  return Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
    Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top)
}

let rendered = 0
let accidentals = 0
const collisions = []
for (const row of catalogue) {
  const { pattern, exercise } = row.document
  if (pattern.input === 'sticking' || pattern.input === 'voices' || pattern.input === 'rhythm') continue
  const tonic = exercise.tonic
  const keys = tonic && pattern.operation === 'score' ? [...new Set([tonic, 'D' + tonic.at(-1), 'Bb' + tonic.at(-1)])] : [tonic]
  for (const key of keys) for (const reverse of [false, true]) {
    const label = [row.id, key, reverse ? 'reverse' : 'forward'].filter(Boolean).join(' ')
    const score = generate({ ...row.document, exercise: { ...exercise, ...(key && { tonic: key }), reverse } })
    const xml = musicXML(score)
    assert.ok(toolkit.loadData(xml), label)
    let drawn = 0
    for (let page = 1; page <= toolkit.getPageCount(); page++) {
      const svg = toolkit.renderToSVG(page)
      const geometry = boxes(svg)
      drawn += geometry.filter(box => box.type === 'accid').length
      for (const a of geometry.filter(box => box.type === 'accid' || box.type === 'harm')) {
        for (const b of geometry) {
          if (b === a || (a.type === 'harm' && b.type !== 'harm') || (a.type === 'accid' && b.type === 'harm')) continue
          if (overlaps(a, b)) collisions.push(`${label} page ${page} ${a.type}/${b.type} ${a.left},${a.top} ${b.left},${b.top}`)
        }
      }
    }
    assert.equal(drawn, (xml.match(/<accidental>/g) ?? []).length, label)
    accidentals += drawn
    rendered++
  }
}
console.log({ rendered, accidentals, collisions: collisions.length })
assert.deepEqual(collisions, [])

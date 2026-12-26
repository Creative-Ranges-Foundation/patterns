import assert from 'node:assert/strict'
import create from '../node_modules/pepperscore/dist/verovio/verovio-module.mjs'
import { VerovioToolkit } from '../node_modules/pepperscore/dist/verovio/verovio.mjs'
import { wave12 } from '../catalogue/index.js'
import { generateTask, musicXML } from '../src/index.js'

const toolkit = new VerovioToolkit(await create())
let rendered = 0
let heads = 0
function render(xml) {
  assert.ok(toolkit.loadData(xml))
  assert.ok(toolkit.getPageCount())
  rendered++
  return Array.from({ length: toolkit.getPageCount() }, (_, i) => toolkit.renderToSVG(i + 1)).join('')
}
for (const { document, id } of wave12) for (const reverse of document.exercise.task.reverseReason ? [false] : [false, true]) {
  const input = { ...document, exercise: { ...document.exercise, reverse } }
  for (let i = 0; i <= document.exercise.task.variants.length; i++) {
    const task = generateTask(input, i)
    const learner = render(musicXML(task.learner))
    if (!task.notation) assert.doesNotMatch(learner, /class="notehead"/, id)
    const score = task.answer.score
    const answer = render(musicXML(score))
    const expected = score.parts ? score.parts.flatMap(part => part.events)
      .reduce((sum, event) => sum + (event.percussionCue ? 1 : event.pitches.length), 0)
      : score.events.filter(event => !event.rest).length
    const notes = (answer.match(/class="notehead"/g) ?? []).length
    assert.equal(notes, expected, id + ' attempt ' + (i + 1))
    heads += notes
    if (id === 'P24-054') assert.equal((answer.match(/class="staff"/g) ?? []).length, 4)
    for (const stage of task.answer.stages) render(musicXML(stage))
  }
}
console.log({ rendered, heads })

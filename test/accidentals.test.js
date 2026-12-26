import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from '../catalogue/index.js'
import { generate, generateTask, musicXML } from '../src/index.js'
import { writeAccidentals } from '../src/accidentals.js'

const note = (step, alter, octave, extra = '') =>
  `<note>${extra}<pitch><step>${step}</step>${alter ? `<alter>${alter}</alter>` : ''}<octave>${octave}</octave></pitch><duration>12</duration><type>quarter</type></note>`
const signs = (fifths, ...bars) =>
  writeAccidentals([`<fifths>${fifths}</fifths>`, ...bars.flatMap(bar => [...bar, '</measure>'])].join('\n'))
    .split('\n').filter(line => line.includes('<note>')).map(line => line.match(/<accidental>(.*?)</)?.[1] ?? '')

test('a sign lasts to the barline and a natural cancels it', () => {
  assert.deepEqual(signs(0, [note('B', -1, 4), note('B', -1, 4), note('B', 0, 4)], [note('B', 0, 4), note('B', -1, 4)]),
    ['flat', '', 'natural', '', 'flat'])
})

test('key signatures and octaves decide which signs are needed', () => {
  assert.deepEqual(signs(-3, [note('E', -1, 4), note('E', 0, 4), note('E', -1, 5), note('E', 0, 5)]),
    ['', 'natural', '', 'natural'])
  assert.deepEqual(signs(2, [note('F', 1, 4), note('F', 2, 4), note('F', 1, 4)]), ['', 'double-sharp', 'sharp'])
})

test('overlapping voices share a staff in time order and tied notes need no sign', () => {
  const backup = '<backup><duration>24</duration></backup>'
  assert.deepEqual(signs(0, [note('C', 0, 4), note('C', 0, 4), backup, note('C', 1, 4), note('G', 0, 3)]),
    ['', 'natural', 'sharp', ''])
  assert.deepEqual(signs(0, [note('C', 1, 4)], [note('C', 1, 4, '<tie type="stop"/>'), note('C', 1, 4)]),
    ['sharp', '', 'sharp'])
})

// Read each score as a musician would and compare the heard pitch with the written one.
test('every catalogue score reads back at its sounding pitch in both directions', () => {
  const marks = { 'flat-flat': -2, flat: -1, natural: 0, sharp: 1, 'double-sharp': 2 }
  let altered = 0
  for (const { id, document: { version, pattern, exercise } } of catalogue) {
    for (const reverse of pattern.reverseReason || exercise.task?.reverseReason ? [false] : [false, true]) {
      const document = { version, pattern, exercise: { ...exercise, reverse } }
      const xml = musicXML(exercise.task ? generateTask(document).answer.score : generate(document))
      const fifths = Number(xml.match(/<fifths>(-?\d+)/)?.[1] ?? 0)
      const inKey = step => fifths > 0 ? Number('FCGDAEB'.indexOf(step) < fifths) : 0 - Number('BEADGCF'.indexOf(step) < -fifths)
      for (const measure of xml.split('<measure ').slice(1)) {
        let time = 0
        let start = 0
        const heard = []
        for (const [tag] of measure.matchAll(/<note[ >].*?<\/note>|<backup>.*?<\/backup>/g)) {
          const read = name => tag.match(`<${name}>([^<]+)<`)?.[1]
          const duration = Number(read('duration') ?? 0)
          if (tag.startsWith('<backup')) { time -= duration; continue }
          if (!tag.includes('<chord/>')) { start = time; time += duration }
          if (read('step')) heard.push({ start, step: read('step'), place: read('staff') + read('step') + read('octave'),
            alter: Number(read('alter') ?? 0), mark: marks[read('accidental')], held: tag.includes('<tie type="stop"/>') })
        }
        const active = {}
        for (const { step, place, alter, mark, held } of heard.sort((a, b) => a.start - b.start)) {
          if (held) continue
          if (mark !== undefined) { active[place] = mark; altered++ }
          assert.equal(active[place] ?? inKey(step), alter, id + (reverse ? ' reversed' : ''))
        }
      }
    }
  }
  assert.ok(altered > 500)
})

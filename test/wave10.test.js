import assert from 'node:assert/strict'
import test from 'node:test'
import { generate, musicXML } from '../src/index.js'
import { bowed, bowedVariant } from '../src/technique.js'
import { tunings } from '../src/fretted.js'
import { build, normalize, preset } from '../explorer/model.js'
import { wave10 } from '../catalogue/index.js'

const flip = stroke => stroke === 'D' ? 'U' : 'D'
const scoreFor = (row, reverse) => generate({ ...row.document, exercise: { ...row.document.exercise, reverse } })
const passes = row => row.document.pattern.reverseReason ? [false] : [false, true]

test('Wave 10 closes all 92 rows and includes every finger order on six strings', () => {
  assert.deepEqual([18, 21].map(family => wave10.filter(row => row.id.startsWith('P' + family)).length), [60, 32])
  assert.ok(wave10.every(row => row.status === 'awaiting-teacher'))
  const orders = new Set()
  for (const row of wave10.slice(0, 24)) {
    const line = scoreFor(row, false).parts[0].events
    assert.equal(line.length, 24)
    const order = line.slice(0, 4).map(event => event.pitches[0].left)
    assert.deepEqual([...order].sort(), [1, 2, 3, 4])
    for (const string of [6, 5, 4, 3, 2, 1]) {
      const cell = line.filter(event => event.pitches[0].string === string)
      assert.deepEqual(cell.map(event => event.pitches[0].left), order)
      assert.ok(cell.every(event => event.pitches[0].fret === event.pitches[0].left + 4 && event.value === 'eighth'))
    }
    orders.add(order.join(''))
  }
  assert.equal(orders.size, 24)
})

test('fretted pitches, grips, slur attacks, bends and pick paths hold in both directions', () => {
  for (const row of wave10.slice(0, 60)) {
    const { picking } = row.document.pattern
    for (const reverse of passes(row)) {
      const score = scoreFor(row, reverse)
      let previous
      let picked
      for (const attack of score.parts[0].events.filter(event => event.pitches.length)) {
        const open = tunings[score.instrument]
        const strings = new Set(attack.pitches.map(note => note.string))
        assert.equal(strings.size, attack.pitches.length, row.id)
        for (const pitch of attack.pitches) assert.equal(pitch.midi, open[pitch.string - 1] + pitch.fret, row.id)
        const frets = attack.pitches.map(note => note.fret).filter(Boolean)
        if (frets.length) assert.ok(Math.max(...frets) - Math.min(...frets) <= (Math.min(...frets) < 7 ? 4 : 5), row.id)
        const [note] = attack.pitches
        if (attack.link) {
          const [prior] = previous.pitches
          assert.equal(attack.pick, undefined, row.id)
          assert.equal(note.string, prior.string, row.id)
          if (attack.link === 'hammer') assert.ok(note.midi > prior.midi, row.id)
          if (attack.link === 'pull') assert.ok(note.midi < prior.midi, row.id)
        }
        if (attack.pick && picked) {
          const delta = note.string - picked.pitches[0].string
          const toward = delta < 0 ? 'D' : 'U'
          if (picking === 'down') assert.equal(attack.pick, 'D', row.id)
          else if (picking === 'economy' && delta) assert.equal(attack.pick, picked.pick, row.id)
          else assert.equal(attack.pick, flip(picked.pick), row.id)
          if (delta && picking === 'inside') assert.equal(attack.pick, toward, row.id)
          if (delta && picking === 'outside') assert.equal(attack.pick, flip(toward), row.id)
        }
        if (attack.bend) {
          assert.ok(note.string <= 3 && [3, 4].includes(note.left), row.id)
          assert.ok([1, 2].includes(attack.bend.targetMidi - note.midi), row.id)
        }
        if (picking === 'bass-alternate' && previous)
          assert.notEqual(note.finger, previous.pitches[0].finger, row.id)
        if (picking === 'bass-rake' && previous)
          assert.equal(note.finger === previous.pitches[0].finger, note.string > previous.pitches[0].string, row.id)
        previous = attack
        if (attack.pick) picked = attack
      }
    }
  }
})

test('violin, viola and cello keep equivalent strings, playable finger frames and alternating bows', () => {
  for (const row of wave10.slice(60)) {
    for (const instrument of Object.keys(bowed)) {
      const document = bowedVariant(row.document, instrument)
      for (const reverse of passes(row)) {
        const score = generate({ ...document, exercise: { ...document.exercise, reverse } })
        const line = score.parts[0].events
        const violin = scoreFor(row, reverse).parts[0].events
        let bow = 'U'
        let inBow = false
        for (const [index, event] of line.entries()) {
          assert.deepEqual(event.pitches.map(note => note.string), violin[index].pitches.map(note => note.string), row.id)
          if (!event.pitches.length) continue
          for (const [i, note] of event.pitches.entries()) {
            assert.equal(note.midi, bowed[instrument][note.string - 1] + note.fret, row.id)
            assert.equal(note.midi - violin[index].pitches[i].midi,
              instrument === 'violin' ? 0 : instrument === 'viola' || document.pattern.celloOctave ? -7 : -19, row.id)
            assert.equal(note.left === 0, note.fret === 0, row.id)
            if (instrument === 'cello' && !['P21-024', 'P21-025', 'P21-028'].includes(row.id))
              assert.equal(note.left, [0, null, 1, 2, 3, 4][note.fret], row.id)
          }
          if (event.pitches.length > 1)
            assert.equal(Math.abs(event.pitches[0].string - event.pitches[1].string), 1, row.id)
          if (event.technique === 'pizzicato') { assert.equal(event.bow, undefined); continue }
          if (!inBow) {
            bow = flip(bow)
            assert.equal(event.bow, bow, row.id)
          } else assert.equal(event.bow, undefined, row.id)
          assert.equal(event.sameBow, inBow, row.id)
          if (event.slur === 'start') inBow = true
          if (event.slur === 'stop') inBow = false
        }
        assert.equal(inBow, false, row.id)
        const clef = { violin: 'G', viola: 'C', cello: 'F' }[instrument]
        assert.match(musicXML(score), new RegExp('<clef><sign>' + clef + '</sign>'))
        const linked = build(normalize({ ...preset(row), instrument, reverse }))
        assert.deepEqual(linked.score.parts, score.parts, row.id)
        assert.equal(linked.sheet, undefined)
      }
    }
  }
})

test('forward-only studies have a reason and reject reversed score generation', () => {
  for (const row of wave10.filter(row => row.document.pattern.reverseReason)) {
    assert.throws(() => scoreFor(row, true), { message: row.document.pattern.reverseReason })
    assert.equal(normalize({ ...preset(row), reverse: true }).reverse, false)
  }
})

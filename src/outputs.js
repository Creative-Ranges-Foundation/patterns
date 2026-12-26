import { winds } from './study.js'
import { bowed, gestureLabels } from './technique.js'
import { isUnpitched, techniqueMarks } from './fretted.js'
import { writeAccidentals } from './accidentals.js'
import { percussionVoices } from './voices.js'
import { beatStarts, ticksPerQuarter } from './timing.js'

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function harmonyXML({ root, kind, bass }) {
  const alter = root.alter ? `<root-alter>${root.alter}</root-alter>` : ''
  const [base, degree, change] = {
    'augmented-major-seventh': ['augmented', 7, 0],
    'major-flat-five': ['major', 5, -1],
    'dominant-flat-five': ['dominant', 5, -1],
    'dominant-sus4': ['suspended-fourth', 7, -1],
    'six-nine': ['major-sixth', 9, 0],
    'minor-six-nine': ['minor-sixth', 9, 0],
    'add-nine': ['major', 9, 0],
    'minor-add-nine': ['minor', 9, 0],
    'minor-major-ninth': ['major-minor', 9, 0],
    'dominant-11th': ['dominant-11th'],
    'major-sharp-eleventh': ['major-seventh', 11, 1],
    'minor-flat-ninth': ['minor-seventh', 9, -1],
    'half-diminished-flat-ninth': ['half-diminished', 9, -1],
    'dominant-sharp-five': ['dominant', 5, 1],
    'dominant-flat-ninth': ['dominant', 9, -1],
    'dominant-sharp-ninth': ['dominant', 9, 1],
    'dominant-flat-thirteenth': ['dominant', 13, -1],
    'dominant-sharp-eleventh': ['dominant', 11, 1],
  }[kind] ?? [kind]
  let content = kind === 'altered-dominant' ? '<kind text="7alt">dominant</kind>' : `<kind>${base}</kind>`
  if (bass) {
    const bassAlter = bass.alter ? `<bass-alter>${bass.alter}</bass-alter>` : ''
    content += `<bass><bass-step>${bass.step}</bass-step>${bassAlter}</bass>`
  }
  if (degree)
    content += `<degree><degree-value>${degree}</degree-value><degree-alter>${change}</degree-alter><degree-type>${degree === 5 ? 'alter' : 'add'}</degree-type></degree>`
  return `<harmony><root><root-step>${root.step}</root-step>${alter}</root>${content}</harmony>`
}

function noteXML(pitch, index, event, type, phase, layout) {
  const { duration, value, tie, accent, tuplet, ratio, slur, technique } = event
  const articulation = ['staccato', 'spiccato'].includes(technique) ? 'staccato' : event.articulation === 'spiccato' ? 'staccato' : event.articulation
  const ties = tie === 'continue' ? ['stop', 'start'] : tie ? [tie] : []
  const tags = tag => ties.map(type => `<${tag} type="${type}"/>`).join('')
  const printed = pitch?.written ?? pitch
  const alter = printed?.alter ? `<alter>${printed.alter}</alter>` : ''
  // Verovio reads unpitched locators relative to the E4 slot for every clef.
  const [displayStep, displayOctave] = (layout?.bass && { 1: ['E', 5], 2: ['C', 5], 3: ['A', 4], 4: ['F', 4] }[event.dampedString]) || ['B', 4]
  const sound = pitch
    ? `<pitch><step>${printed.step}</step>${alter}<octave>${printed.octave}</octave></pitch>`
    : isUnpitched(technique) ? `<unpitched><display-step>${displayStep}</display-step><display-octave>${displayOctave}</display-octave></unpitched>` : '<rest/>'
  if (value) {
    const triple = value.includes('triplet') || value.startsWith('swing')
    const name =
      { 'swing-long': 'quarter', 'swing-short': 'eighth' }[value] ??
      value.replace('dotted-', '').replace('-triplet', '')
    const marks =
      tags('tied') +
      (!index && tuplet ? `<tuplet type="${tuplet}"/>` : '') +
      (!index && (accent || articulation || event.breath)
        ? '<articulations>' + (accent ? '<accent/>' : '') + (articulation ? `<${articulation}/>` : '') + (event.breath ? '<breath-mark/>' : '') + '</articulations>' : '') +
      (!index && event.fermata ? '<fermata/>' : '') +
      (!index && slur ? slur.split('-').map(type => `<slur type="${type}"${layout?.bowed ? ' placement="above"' : ''}/>`).join('') : '') +
      technicalXML(pitch, index, event, layout) +
      (!index ? layout?.gesture ?? '' : '')
    const { text, syllabic, extend } = event.lyric ?? {}
    const lyric = !index && (text || extend)
      ? `<lyric>${syllabic ? `<syllabic>${syllabic}</syllabic>` : ''}${text ? `<text>${escape(text)}</text>` : ''}${extend ? `<extend type="${extend}"/>` : ''}</lyric>` : ''
    return `<note>${index ? '<chord/>' : ''}${sound}<duration>${duration}</duration>${tags('tie')}${layout ? `<voice>${layout.voice}</voice>` : ''}<type>${name}</type>${value.startsWith('dotted-') ? '<dot/>' : ''}${ratio || triple ? `<time-modification><actual-notes>${ratio?.[0] ?? 3}</actual-notes><normal-notes>${ratio?.[1] ?? 2}</normal-notes></time-modification>` : ''}${layout?.stem && pitch ? `<stem>${layout.stem}</stem>` : ''}${event.mute || isUnpitched(technique) ? '<notehead>x</notehead>' : technique === 'harmonic' ? '<notehead>diamond</notehead>' : ''}${layout?.staff ? `<staff>${layout.staff}</staff>` : ''}${index ? '' : beamXML(layout?.beams)}${marks ? `<notations>${marks}</notations>` : ''}${lyric}</note>`
  }
  let timing = ''
  if (type === 'eighth-triplet') {
    type = 'eighth'
    timing =
      '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>'
    if (!index && phase !== 1)
      timing += `<notations><tuplet type="${phase ? 'stop' : 'start'}"/></notations>`
  }
  return `<note>${index ? '<chord/>' : ''}${sound}<duration>${duration}</duration><type>${type}</type>${timing}</note>`
}

export function musicXML(score) {
  const xml = score.instrument === 'snare' ? percussionXML(score)
    : score.instrument === 'percussion' ? voicesXML(score)
    : writeAccidentals(score.parts ? partsXML(score) : lineXML(score))
  if (!score.exercise.prompt) return xml
  const learner = xml.replace('</work>', '</work><credit page="1"><credit-words>' +
    escape(score.exercise.prompt) + '</credit-words></credit>')
  return score.exercise.blankTask ? learner.replace(/<time>.*?<\/time>/, '<time><senza-misura/></time>')
    .replace(/      <direction>.*?<\/direction>\n/, '')
    .replaceAll('<note>', '<note print-object="no">') : learner
}

function lineXML(score) {
  const { exercise, events, fifths, bar } = score
  const {
    title,
    bpm,
    meter: [beats, unit],
    duration,
  } = exercise
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<score-partwise version="4.0">',
    `  <work><work-title>${escape(title)}</work-title></work>`,
    '  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>',
    '  <part id="P1">',
  ]
  for (const [i, e] of events.entries()) {
    if (e.onset % bar === 0) {
      const partial = events.at(-1).onset + events.at(-1).duration - e.onset < bar
      lines.push(`    <measure number="${1 + e.onset / bar}"${partial ? ' implicit="yes"' : ''}>`)
      if (!i)
        lines.push(
          `      <attributes><divisions>${ticksPerQuarter(score)}</divisions><key><fifths>${fifths}</fifths></key><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>`,
          `      <direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${bpm}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`,
        )
    }
    if (e.harmony) lines.push('      ' + harmonyXML(e.harmony))
    const voices = e.pitches.length ? e.pitches : [null]
    voices.forEach((p, j) => lines.push('      ' + noteXML(p, j, e, duration, i % 3)))
    if ((e.onset + e.duration) % bar === 0 || i === events.length - 1) lines.push('    </measure>')
  }
  return [...lines, '  </part>', '</score-partwise>', ''].join('\n')
}


function technicalXML(pitch, index, { stroke, pick, bow: direction, technique }, layout) {
  if (!stroke && !pick && !direction && (!pitch || (!pitch.string && pitch.finger == null))) return ''
  const bow = !index && (direction || stroke) ? ((direction ?? stroke) === 'D' ? '<down-bow/>' : '<up-bow/>') : ''
  const left = pitch?.left != null && !layout?.omitLeft && !layout?.dyad && !layout?.bowed
    ? `<fingering>${pitch.left}</fingering>` : ''
  const picking = pick && !index ? (pick === 'D' ? '<down-bow/>' : '<up-bow/>') : ''
  const finger = pitch?.finger != null && !(layout?.brush && index) && !(layout?.stem === 'down' && pitch.finger === 'p')
    ? `<fingering${(layout?.stem === 'down' && pitch.finger === 'p' || pitch.left != null) ? ' placement="below"' : ''}>${pitch.finger}</fingering>` : ''
  const harmonic = technique === 'harmonic' ? '<harmonic><natural/><sounding-pitch/></harmonic>' : ''
  return `<technical>${bow}${picking}${harmonic}${left}${finger}${pitch?.string && !layout?.bowed ? `<string>${pitch.string}</string><fret>${pitch.fret}</fret>` : ''}</technical>`
}

const beamXML = (beams = []) =>
  beams.map((type, i) => `<beam number="${i + 1}">${type}</beam>`).join('')

// Join consecutive attacks shorter than a quarter within each beat.
export function beamGroups(events, [beats, unit], score = {}, measure) {
  const resolution = ticksPerQuarter(score)
  const beat = unit === 8 ? resolution * 1.5 : resolution
  const bar = beats * 4 * resolution / unit
  const levels = (e) => {
    if (measure) {
      if (!e || e.rest) return 0
      return { '32nd': 3, '16th': 2, eighth: 1,
        'dotted-eighth': 1 }[e.value] ?? 0
    }
    if (!e?.pitches.length && !e?.hand && !isUnpitched(e?.technique)) return 0
    if (score.measures)
      return { '32nd': 3, '16th': 2, eighth: 1 }[e.value.replace(/^dotted-/, '').replace(/-triplet$/, '')] ?? 0
    if (!e.hand)
      return e.value.startsWith('16th') ? 2 : /^(dotted-)?eighth$|^swing-short$/.test(e.value) ? 1 : 0
    const value = e.value.replace(/^dotted-/, '').replace(/-triplet$/, '')
    return { '32nd': 3, '16th': 2, eighth: 1, 'swing-short': 1 }[value] ?? 0
  }
  // Legacy parts are passed one measure at a time, with their original beat grid.
  const position = (e) => score.resolution ? e.onset % bar : e.onset
  const starts = measure && beatStarts(measure, score)
  const beatIndex = e => starts ? starts.findLastIndex(start => start <= e.onset - measure.onset)
    : Math.floor(position(e) / beat)
  const sameBeat = (a, b) => a && b && (measure && (a.ratio || b.ratio)
    ? a.tupletId === b.tupletId
    : beatIndex(a) === beatIndex(b))
  return events.map((e, i) => {
    const [before, after] = [events[i - 1], events[i + 1]].map((n) => (sameBeat(e, n) ? levels(n) : 0))
    if (!before && !after) return []
    return Array.from({ length: levels(e) }, (_, level) => {
      const left = before > level
      const right = after > level
      if (left && right) return 'continue'
      if (left) return 'end'
      if (right) return 'begin'
      return before ? 'backward hook' : 'forward hook'
    })
  })
}

// E4 places the unpitched stroke on the single percussion staff line.
const snare = '<unpitched><display-step>E</display-step><display-octave>4</display-octave></unpitched>'
const sticking = (hand, placement = 'below') => `<technical><fingering placement="${placement}">${hand}</fingering></technical>`

function percussionNote(event, beams) {
  const { hand, duration, value, accent, buzz, tuplet } = event
  const name = value.replace('dotted-', '').replace('-triplet', '')
  const marks = (tuplet ? `<tuplet type="${tuplet}"${tuplet === 'start' ? ' bracket="yes"' : ''}/>` : '') +
    (accent ? '<articulations><accent placement="above"/></articulations>' : '') +
    (buzz ? '<ornaments><tremolo type="unmeasured">0</tremolo></ornaments>' : '') +
    (hand ? sticking(hand) : '')
  const type = `<type>${name}</type>${value.startsWith('dotted-') ? '<dot/>' : ''}`
  const triple = value.endsWith('-triplet')
    ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>' : ''
  return `<note>${hand ? snare : '<rest/>'}<duration>${duration}</duration>${type}${triple}${hand ? '<stem>up</stem>' : ''}${beamXML(beams)}${marks ? `<notations>${marks}</notations>` : ''}</note>`
}

function percussionXML(score) {
  const { exercise, events, bar } = score
  const { title, bpm, meter: [beats, unit] } = exercise
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<score-partwise version="4.0">',
    `  <work><work-title>${escape(title)}</work-title></work>`,
    '  <part-list><score-part id="P1"><part-name>Snare</part-name></score-part></part-list>',
    '  <part id="P1">',
  ]
  let beams
  let first
  for (const [i, event] of events.entries()) {
    if (event.onset % bar === 0) {
      first = i
      const next = events.findIndex(e => e.onset === event.onset + bar)
      beams = beamGroups(events.slice(i, next < 0 ? events.length : next), exercise.meter, score)
      lines.push(`    <measure number="${1 + event.onset / bar}">`)
      if (i === 0) lines.push(
        `      <attributes><divisions>${ticksPerQuarter(score)}</divisions><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time><clef><sign>percussion</sign><line>1</line></clef><staff-details><staff-lines>1</staff-lines></staff-details></attributes>`,
        `      <direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${bpm}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`,
      )
    }
    lines.push(...graceXML(event, snare, 'up'))
    lines.push('      ' + percussionNote(event, beams[i - first]))
    if ((event.onset + event.duration) % bar === 0) lines.push('    </measure>')
  }
  return [...lines, '  </part>', '</score-partwise>', ''].join('\n')
}

function graceXML(event, unpitched, stem, voice = '', head = '', placement) {
  return (event.graces ?? []).map((grace, i) => {
    const drag = event.graces.length === 2
    const beams = drag ? beamXML(Array(2).fill(i ? 'end' : 'begin')) : ''
    return `      <note><grace slash="${drag ? 'no' : 'yes'}"/>${unpitched}${voice}<type size="cue">${drag ? '16th' : 'eighth'}</type><stem>${stem}</stem>${head}${beams}<notations>${sticking(grace.hand, placement)}</notations></note>`
  })
}

function voicesXML(score) {
  const definitions = score.voices.map(name => percussionVoices[name])
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<score-partwise version="4.0">',
    `  <work><work-title>${escape(score.exercise.title)}</work-title></work>`,
    '  <part-list><score-part id="P1"><part-name>Percussion</part-name>' +
      definitions.map(({ label }, i) => `<score-instrument id="I${i + 1}"><instrument-name>${label}</instrument-name></score-instrument>`).join('') +
      '</score-part></part-list>',
    '  <part id="P1">',
  ]
  for (const [i, bar] of score.bars.entries()) {
    const { meter: [beats, unit], tempoRatio, bpm } = bar
    lines.push(`    <measure number="${i + 1}">`)
    if (!i || score.bars[i - 1].meter.join() !== bar.meter.join()) {
      const setup = i ? '' : `<divisions>${ticksPerQuarter(score)}</divisions>`
      const staff = i ? '' : '<clef><sign>percussion</sign><line>3</line></clef><staff-details><staff-lines>5</staff-lines></staff-details>'
      lines.push(`      <attributes>${setup}<time><beats>${beats}</beats><beat-type>${unit}</beat-type></time>${staff}</attributes>`)
    }
    if (!i || tempoRatio) {
      if (tempoRatio)
        lines.push(`      <direction placement="below"><direction-type><words>${tempoRatio.join(':')} tempo</words></direction-type></direction>`)
      lines.push(`      <direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${Number(bpm.toFixed(5))}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`)
    }
    const measure = score.events.filter(event => event.group === i + 1)
    for (const [j, name] of score.voices.entries()) {
      if (j) lines.push(`      <backup><duration>${bar.duration}</duration></backup>`)
      const { position: [step, octave], stem, head: shape } = definitions[j]
      const coordinate = `<display-step>${step}</display-step><display-octave>${octave}</display-octave>`
      const sound = `<unpitched>${coordinate}</unpitched>`
      const instrument = `<instrument id="I${j + 1}"/>`
      const voice = `<voice>${j + 1}</voice>`
      const head = shape === 'normal' ? '' : `<notehead>${shape}</notehead>`
      const events = measure.filter(event => event.voice === name)
      const kit = !['clap', 'pulse', 'right', 'left'].includes(name)
      const splitHands = definitions.some(voice => voice.stem === 'down')
      const placement = splitHands && stem === 'up' ? 'above' : 'below'
      const otherAttacks = kit && measure.filter(event => event.voice !== name && !event.rest)
      const beams = beamGroups(events, bar.meter, score, bar)
      for (const [k, event] of events.entries()) {
        const { rest, value, duration, hand, tie, ratio, tuplet, accent, buzz } = event
        const ties = { start: ['start'], stop: ['stop'], continue: ['stop', 'start'] }[tie] ?? []
        const tags = tag => ties.map(type => `<${tag} type="${type}"/>`).join('')
        const unit = value.replace('dotted-', '')
        const dots = value.startsWith('dotted-') ? '<dot/>' : ''
        const timing = ratio ? `<time-modification><actual-notes>${ratio[0]}</actual-notes><normal-notes>${ratio[1]}</normal-notes></time-modification>` : ''
        const marks = tags('tied') +
          (tuplet ? `<tuplet type="${tuplet}"${tuplet === 'start' ? ' bracket="yes" show-number="actual"' : ''}/>` : '') +
          (accent ? '<articulations><accent placement="above"/></articulations>' : '') +
          (buzz ? '<ornaments><tremolo type="unmeasured">0</tremolo></ornaments>' : '') +
          (hand ? sticking(hand, placement) : '')
        lines.push(...graceXML(event, sound, stem, instrument + voice, head, placement))
        // Silent kit layers keep their duration without obscuring other voices.
        const hidden = rest && ((otherAttacks && otherAttacks.some(other =>
          event.onset <= other.onset && other.onset < event.onset + duration)) ||
          (score.patternId === 'P22-060' && stem === 'down'))
        lines.push(`      <note${hidden ? ' print-object="no"' : ''}>${rest ? `<rest>${coordinate}</rest>` : sound}<duration>${duration}</duration>${tags('tie')}${rest ? '' : instrument}${voice}<type>${unit}</type>${dots}${timing}${rest ? '' : `<stem>${stem}</stem>${head}`}${beamXML(beams[k])}${marks ? `<notations>${marks}</notations>` : ''}</note>`)
      }
    }
    lines.push('    </measure>')
  }
  return [...lines, '  </part>', '</score-partwise>', ''].join('\n')
}

function voicePartsXML(score) {
  const parts = score.parts.map((part, i) => {
    const xml = partsXML({ ...score, parts: [part] })
    const start = xml.indexOf('  <part id="P1">')
    return { name: part.name, id: 'P' + (i + 1), body: xml.slice(start, xml.indexOf('</score-partwise>'))
      .replace('<part id="P1">', `<part id="P${i + 1}">`) }
  })
  return '<?xml version="1.0" encoding="UTF-8"?>\n<score-partwise version="4.0">\n' +
    `  <work><work-title>${escape(score.exercise.title)}</work-title></work>\n` +
    '  <part-list><part-group type="start" number="1"><group-symbol>bracket</group-symbol></part-group>' +
    parts.map(({ name, id }) => `<score-part id="${id}"><part-name>${escape(name)}</part-name></score-part>`).join('') +
    '<part-group type="stop" number="1"/></part-list>\n' + parts.map(part => part.body).join('') + '</score-partwise>\n'
}

function partsXML(score) {
  const { exercise, parts, instrument, events, occurrences, bar, fifths, measures, groups } = score
  const { title, bpm, meter: [beats, unit] } = exercise
  if (instrument === 'voice' && parts.length > 1) return voicePartsXML(score)
  const piano = instrument === 'piano'
  const slapPop = parts.some(part => part.events.some(event => event.technique === 'slap' || event.technique === 'pop'))
  const bowedPart = Object.hasOwn(bowed, instrument)
  const grandStaff = !measures && piano && parts.length === 2
  const guitarVoices = measures && instrument === 'guitar' && parts.length === 2 &&
    parts.some(part => part.name === 'thumb') && parts.some(part => part.name === 'treble')
  const oneHand = parts.some(part => part.name === 'right-holds')
  const separate = grandStaff || Boolean(measures && parts.length > 1 && !guitarVoices && !oneHand)
  const wind = winds[instrument]
  const interval = wind && wind.interval[1] ? `<transpose><diatonic>${-wind.interval[0]}</diatonic><chromatic>${-wind.interval[1]}</chromatic></transpose>` : ''
  const voices = grandStaff ? ['right', 'left'].map((name) => parts.find((part) => part.name === name))
    : measures ? parts : [...parts].reverse() // The upper voice comes first so its rests sit above the thumb.
  const octaveClef = instrument === 'guitar' || instrument === 'bass' || score.patternId === 'P09-014'
  const clefs = (separate ? voices : voices.slice(0, 1)).map(({ clef }, i) =>
    `<clef${separate ? ` number="${i + 1}"` : ''}><sign>${clef}</sign>${clef === 'percussion' ? '' : `<line>${{ F: 4, C: 3, G: 2 }[clef]}</line>`}${octaveClef ? '<clef-octave-change>-1</clef-octave-change>' : ''}</clef>`,
  ).join('')
  const partName = { piano: 'Piano', bass: 'Bass', guitar: 'Guitar', ukulele: 'Ukulele', banjo: 'Banjo', violin: 'Violin', viola: 'Viola', cello: 'Cello' }[instrument] ?? wind?.name ?? (instrument === 'voice' ? 'Voice' : 'Study')
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<score-partwise version="4.0">',
    `  <work><work-title>${escape(title)}</work-title></work>`,
    `  <part-list><score-part id="P1"><part-name>${partName}</part-name></score-part></part-list>`,
    '  <part id="P1">',
  ]
  for (const [i, { onset, degree, duration = bar, implicit }] of (measures ?? occurrences).entries()) {
    lines.push(`    <measure number="${i + 1}"${implicit ? ' implicit="yes"' : ''}>`)
    if (i === 0) lines.push(
      `      <attributes><divisions>${ticksPerQuarter(score)}</divisions><key><fifths>${fifths}</fifths></key><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time>${separate ? `<staves>${voices.length}</staves>` : ''}${clefs}${interval}</attributes>`,
      `      <direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${bpm}</per-minute></metronome></direction-type><sound tempo="${bpm}"/></direction>`,
    )
    if (i === 0 && slapPop)
      lines.push('      <direction placement="above"><direction-type><words>S = Slap · P = Pop</words></direction-type></direction>')
    if (!measures) lines.push('      ' + harmonyXML(events.find((event) => event.onset === onset).harmony))
    for (const [j, part] of voices.entries()) {
      if (j) lines.push(`      <backup><duration>${duration}</duration></backup>`)
      const compactTrill = score.patternId === 'P18-047'
      const layout = { bowed: bowedPart, omitLeft: compactTrill, bass: instrument === 'bass', voice: grandStaff ? 1 : j + 1, staff: separate ? j + 1 : undefined,
        stem: oneHand ? (j ? 'down' : 'up') : guitarVoices ? (part.name === 'thumb' ? 'down' : 'up')
          : !measures && instrument === 'guitar' && voices.length === 2 ? (j ? 'down' : 'up') : undefined }
      const measure = measures
        ? part.events.filter(event => event.onset >= onset && event.onset < onset + duration)
        : part.events.filter(event => event.group === degree)
      const beams = beamGroups(measure, exercise.meter, score)
      for (const [k, event] of measure.entries()) {
        const harmony = measures && !j && groups.find(group => group.onset === event.onset)?.harmony
        if (harmony) lines.push('      ' + harmonyXML(harmony))
        if (event.text) lines.push(`      <direction placement="above"><direction-type><words>${escape(event.text)}</words></direction-type>${separate ? `<staff>${j + 1}</staff>` : ''}</direction>`)
        const mark = techniqueMarks[event.technique]
        if (mark && (k === 0 || measure[k - 1].technique !== event.technique))
          lines.push(`      <direction placement="above"><direction-type><words${/^(slap|pop)$/.test(event.technique)
            ? ` default-y="36" halign="center">${mark[0]}` : '>' + mark}</words></direction-type>${separate ? `<staff>${j + 1}</staff>` : ''}</direction>`)
        const wide = bowedPart || score.patternId.startsWith('P18-')
        const following = part.events[part.events.indexOf(event) + 1]
        const gesture = (event.link === 'slide' || part.events[part.events.indexOf(event) - 1]?.glide ? '<glissando type="stop"/>' : '') +
          (following?.link === 'slide' || event.glide ? '<glissando type="start"/>' : '') +
          (event.link && event.link !== 'slide' && (!following?.link || following.link === 'slide') ? '<slur type="stop"/>' : '') +
          ((!event.link || event.link === 'slide') && following?.link && following.link !== 'slide' ? '<slur type="start"/>' : '')
        if (wide) {
          const legato = event.link && event.link !== 'slide'
          const technique = legato ? { hammer: 'H', pull: 'P', tap: 'T' }[event.link] : ''
          const fingering = compactTrill ? event.pitches[0]?.left ?? '' : ''
          if (technique || fingering !== '')
            lines.push(`      <direction placement="below"><direction-type><words halign="center"${compactTrill ? ' font-size="x-small"' : ''}>${technique}${fingering}</words></direction-type></direction>`)
          const labels = gestureLabels({ ...event, link: legato ? undefined : event.link, pick: undefined, bow: undefined, sameBow: false, articulation: event.articulation === 'spiccato' && !k ? 'spiccato' : undefined, text: undefined })
            .filter(label => !['portato', 'sautillé'].includes(label) || (!k || measure[k - 1].technique !== event.technique))
            .filter(label => label !== 'pizz.' && label !== 'arco' || part.events[part.events.indexOf(event) - 1]?.technique !== event.technique)
          if (labels.length) lines.push(`      <direction placement="above"><direction-type><words>${escape(labels.join(' · '))}</words></direction-type></direction>`)
        }
        const staffNumber = score.patternId === 'P19-028' && part.name === 'left' && event.pitches[0]?.midi >= 72
          ? 1 : layout.staff
        const staff = staffNumber ? `<staff>${staffNumber}</staff>` : ''
        const direction = (type, placement) => lines.push(`      <direction placement="${placement}"><direction-type>${type}</direction-type>${staff}</direction>`)
        const fingers = event.pitches.map(pitch => pitch.keyFinger).filter(Boolean)
        if (fingers.length)
          direction(`<words halign="center" font-size="x-small">${fingers.join(' ')}</words>`, part.name === 'left' ? 'below' : 'above')
        if (event.pitches[0]?.brass) {
          const aligned = ['P20-039', 'P20-040'].includes(score.patternId) ? ' default-y="-65"' : ''
          direction(`<words halign="center" font-size="x-small"${aligned}>${event.pitches[0].brass}</words>`, 'below')
        }
        if (event.wedgeEnd) direction('<wedge type="stop"/>', 'below')
        if (event.dynamic) direction(`<dynamics><${event.dynamic}/></dynamics>`, 'below')
        if (event.hairpin) direction(`<wedge type="${event.hairpin === 'rise' ? 'crescendo' : 'diminuendo'}"/>`, 'below')
        const dyad = event.pitches.length === 2 && event.pitches.every(tone => tone.left != null)
        const below = bowedPart || dyad ? event.pitches[0]?.left
          : layout.stem === 'down' && event.pitches.some(pitch => pitch.finger === 'p') ? 'p' : undefined
        if (below != null) direction(`<words halign="center" font-size="x-small">${below}</words>`, 'below')
        if (dyad) direction(`<words halign="center" font-size="x-small">${event.pitches[1].left}</words>`, 'above')
        const notes = event.pitches.length ? event.pitches : [null]
        notes.forEach((pitch, index) => lines.push('      ' + noteXML(pitch, index, event, null, null,
          { ...layout, staff: staffNumber, gesture, dyad, beams: beams[k], brush: instrument === 'banjo' && event.stroke === 'D' })))
      }
    }
    lines.push('    </measure>')
  }
  return [...lines, '  </part>', '</score-partwise>', ''].join('\n')
}

const ids = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'Bb', 'B']

// Before the first arrow Note·Tiles chooses the nearest pitch, breaking ties down.
// An arrow persists until reversed. Repeated classes hold unless freshly directed.
export class UnsupportedTilesError extends Error {}

export function tiles(score) {
  return tileDocument(score, false)
}

// The Explorer supplies its own audio clock. A visual guide can retain the pitch
// classes when native tile playback would start in the wrong octave.
export function staticTilePreview(score) {
  return tileDocument(score, true)
}

function tileDocument(score, visualOnly) {
  const { exercise, root, parts, instrument } = score
  if (exercise.prompt) throw new UnsupportedTilesError('Use the learner and answer sheets for this task')
  let { events } = score
  if (instrument === 'percussion') throw new UnsupportedTilesError('Tiles cannot show unpitched percussion voices')
  if (instrument === 'snare') throw new UnsupportedTilesError('Tiles cannot show unpitched percussion sticking')
  if (parts) {
    if (Object.hasOwn(bowed, instrument) || /^P(?:18|19|20)-/.test(score.patternId)) throw new UnsupportedTilesError('Tiles cannot show these playing techniques')
    if (instrument === 'guitar') throw new UnsupportedTilesError('Tiles cannot show guitar technique')
    if (['ukulele', 'banjo'].includes(instrument) || parts.some(part => part.events.some(event => event.technique)))
      throw new UnsupportedTilesError('Tiles cannot show fretted technique')
    if (parts.length !== 1 || parts[0].events.some((event) => event.pitches.length > 1))
      throw new UnsupportedTilesError('Tiles require a single line in one part')
    events = parts[0].events
  }
  if (!visualOnly && events.some((e) => e.duration !== events[0].duration || e.tie || e.accent))
    throw new UnsupportedTilesError('Native tiles cannot preserve mixed durations, ties or accents')
  const bpm = visualOnly ? exercise.bpm : (exercise.bpm * ticksPerQuarter(score)) / events[0].duration
  if (!Number.isInteger(bpm) || bpm < 20 || bpm > 300)
    throw new UnsupportedTilesError('Unsupported tile tempo')
  const items = []
  const midi = []
  let previous,
    direction = 0,
    spelling = 0
  for (const { pitches } of events) {
    if (!pitches.length) {
      items.push({ type: 'pause' })
      continue
    }
    if (pitches.length > 1) throw new UnsupportedTilesError('Tiles require a single line')
    const [note] = pitches
    const value = note.midi
    const noteId = ids[value % 12]
    if (
      !visualOnly &&
      (value < 48 || value > 84 || (previous === undefined && (value < 60 || value > 71)))
    )
      throw new UnsupportedTilesError('Unrepresentable tile register at ' + note.pitch)
    if (note.alter) {
      if (
        Math.abs(note.alter) > 1 ||
        !noteId.match(/^(Cs|Ds|Fs|Gs|Bb)$/) ||
        (spelling && spelling !== note.alter)
      )
        throw new UnsupportedTilesError('Unsupported tile spelling at ' + note.pitch)
      spelling = note.alter
    }
    if (previous !== undefined) {
      const delta = value - previous
      if (!visualOnly && Math.abs(delta) > 12)
        throw new UnsupportedTilesError('Tile leap exceeds one octave')
      const needsArrow = direction ? Math.sign(delta) !== direction : delta > 5 || delta < -6
      if (delta && (needsArrow || Math.abs(delta) === 12)) {
        direction = Math.sign(delta)
        items.push({ type: 'arrow', dir: direction > 0 ? 'up' : 'down' })
      }
    }
    midi.push({ index: items.length, midi: value, name: noteId.replace('s', '#') + note.octave })
    items.push({ type: 'note', noteId })
    previous = value
  }
  const mode =
    score.mode ?? exercise.scale ??
    (exercise.chord?.endsWith('m') ? 'minor' : root && exercise.chord === root.name ? 'major' : null)
  const quality = mode === 'natural-minor' ? 'minor' : mode
  const songKey = ['major', 'minor'].includes(quality)
    ? { root: ids[root.midi % 12], quality }
    : { root: null, quality: null }
  return {
    part: '',
    title: exercise.title,
    subtitle: '',
    composer: '',
    tempoStyle: '',
    songKey,
    tilesPerRow: 'auto',
    size: 64,
    paper: 'A4',
    orientation: 'portrait',
    accidentalStyle: spelling < 0 ? 'flat' : 'sharp',
    displayMode: 'pitch',
    fingeringPositions: { violin: [1, 2, 3, 4], cello: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4] },
    bpm,
    items,
    ...(visualOnly ? {} : { midi }),
  }
}

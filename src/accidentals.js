const sharps = 'FCGDAEB'
const names = { '-2': 'flat-flat', '-1': 'flat', 0: 'natural', 1: 'sharp', 2: 'double-sharp' }

function signature(fifths) {
  const order = fifths < 0 ? [...sharps].reverse() : [...sharps]
  return Object.fromEntries(order.slice(0, Math.abs(fifths)).map(step => [step, Math.sign(fifths)]))
}

// Readers draw an accidental only where the file asks for one. A sign lasts to the
// barline for its own line or space, across every voice on that staff.
export function writeAccidentals(xml) {
  const lines = xml.split('\n')
  let key = {}
  let cursor = 0
  let onset = 0
  let notes = []
  const number = (line, tag) => Number(line.match(`<${tag}>(-?\\d+)</${tag}>`)?.[1] ?? 0)
  for (const [index, line] of lines.entries()) {
    if (line.includes('<fifths>')) key = signature(number(line, 'fifths'))
    if (line.includes('<backup>')) cursor -= number(line, 'duration')
    if (/<note[ >]/.test(line)) {
      if (!line.includes('<chord/>')) {
        onset = cursor
        cursor += number(line, 'duration')
      }
      const step = line.match(/<step>(\w)<\/step>/)?.[1]
      if (step) notes.push({ index, onset, step, alter: number(line, 'alter'),
        place: [number(line, 'staff'), step, number(line, 'octave')].join(),
        held: line.includes('<tie type="stop"/>') })
    }
    if (!line.includes('</measure>')) continue
    const written = {}
    for (const { index, step, alter, place, held } of notes.sort((a, b) => a.onset - b.onset || a.index - b.index)) {
      if (held || (written[place] ?? key[step] ?? 0) === alter) continue
      written[place] = alter
      lines[index] = lines[index].replace(/<type>\w+<\/type>(<dot\/>)?/, `$&<accidental>${names[alter]}</accidental>`)
    }
    notes = []
    cursor = 0
  }
  return lines.join('\n')
}

export const pretty = (name) => name.replace(/[A-G][b♭]+/g, pitch => pitch.replaceAll('b', '♭')).replaceAll('#', '♯')

export function adjacentKey(keys, key, by) {
  return keys[(keys.indexOf(key) + by + keys.length) % keys.length]
}

// Catalogue titles can name a note or a chord from the authored exercise.
const namedPitch = /(?:^|[^\p{L}\p{N}])[A-G](?:[#♯b♭]{1,2}|-(?:flat|sharp))?(?:(?:maj|min|dim|aug|sus|add|m)?\d[\w#♯♭]*|maj|min|dim|aug|m)?(?![\p{L}\p{N}])/u

export function transposedName(title, id) {
  // A and B designate voicing types in this study.
  if (id === 'P15-035') return title
  return namedPitch.test(title) ? 'Pattern ' + id : title
}

export function titleInKey(title, key) {
  return title + ' · ' + pretty(key)
}

export function patternName({ title, id, document: { exercise } }, key) {
  const authored = (exercise.root ?? exercise.tonic)?.slice(0, -1)
  return key && key !== authored ? transposedName(title, id) : title
}

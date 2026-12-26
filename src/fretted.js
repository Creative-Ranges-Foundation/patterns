export const tunings = {
  guitar: [64, 59, 55, 50, 45, 40],
  bass: [43, 38, 33, 28],
  ukulele: [69, 64, 60, 67],
  banjo: [62, 59, 55, 50, 67],
}

export const techniqueLabels = {
  dead: 'Dead note',
  'palm-mute': 'Palm mute',
  slap: 'Slap',
  pop: 'Pop',
  harmonic: 'Natural harmonic',
  staccato: 'Staccato',
  'let-ring': 'Let ring',
  percussion: 'Hand slap',
}

export const techniqueMarks = {
  'palm-mute': 'P.M.',
  slap: 'Slap',
  pop: 'Pop',
  'let-ring': 'Let ring',
  percussion: 'Hand slap',
}

export const isUnpitched = technique => technique === 'dead' || technique === 'percussion'

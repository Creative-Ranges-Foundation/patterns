export function stickingText({ hand, graces, accent, buzz, rest }) {
  if (rest) return '–'
  return (accent ? '>' : '') + (graces ?? []).map(g => g.hand.toLowerCase()).join('') + hand + (buzz ? 'z' : '')
}

const graceSpacing = 0.03

export function graceCues(event, when, previous) {
  const graces = event.graces ?? []
  const step = Math.min(graceSpacing, (when - previous) / (graces.length + 1))
  return graces.map(({ hand }, grace) => ({ hand, grace, when: when - step * (graces.length - grace) }))
}

// Preserve the drag rhythm when there is only room for a tighter grace pair.
export function snareCues(events, seconds, start, previous = -Infinity) {
  const origin = events[0].onset
  return events.flatMap((event, index) => {
    const when = start + (event.onset - origin) * seconds
    if (!event.hand) return [{ index, when }]
    const graces = graceCues(event, when, previous)
    previous = when
    return [
      ...graces.map(grace => ({ index, ...grace })),
      { hand: event.hand, index, when, accent: event.accent, buzz: event.buzz },
    ]
  })
}

export function snareBuffer(ctx) {
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.115), ctx.sampleRate)
  const data = noise.getChannelData(0)
  let body = 0
  let previous = 0
  for (let i = 0; i < data.length; i++) {
    const value = Math.random() * 2 - 1
    body += 0.12 * (value - body)
    data[i] = 0.4 * (value - previous) + 0.6 * body
    previous = value
  }
  return noise
}

export function playSnare(ctx, noise, cue, sound) {
  const grace = cue.grace !== undefined
  const peak = grace ? 0.11 : cue.accent ? 0.62 : 0.34
  const bounces = cue.buzz ? [1, 0.65, 0.43, 0.25] : [1]
  for (const [i, gain] of bounces.entries()) {
    const voice = ctx.createBufferSource()
    voice.buffer = noise
    const pan = ctx.createStereoPanner()
    pan.pan.value = cue.hand === 'R' ? 0.13 : -0.13
    sound(voice, gain * peak, cue.when + i * 0.019, cue.buzz ? 0.033 : grace ? 0.037 : 0.105, 0.002, pan)
  }
}

import { useRef, useState, useEffect } from 'react'

// Schedule each pass on the audio clock. The UI cursor follows the same clock.
export function usePlayback(score) {
  const [position, setPosition] = useState(null)
  const [error, setError] = useState('')
  const [loop, setLoop] = useState(false)
  const repeat = useRef(false)
  const active = useRef(null)
  const context = useRef(null)
  const [clock] = useState(() => {
    const listeners = new Set()
    return {
      now: () => active.current?.seconds?.() ?? -1,
      get playing() {
        return Boolean(active.current?.seconds)
      },
      subscribe(fn) {
        listeners.add(fn)
        return () => listeners.delete(fn)
      },
      notify(type) {
        for (const fn of listeners) fn({ type, time: this.now() })
      },
    }
  })
  function stop() {
    const run = active.current
    active.current = null
    if (run) {
      clock.notify('pause')
      cancelAnimationFrame(run.frame)
      run.bus.disconnect()
      for (const osc of run.voices) osc.stop()
    }
    setPosition(null)
  }
  useEffect(
    () => () => {
      stop()
      context.current?.close()
    },
    [],
  )
  async function play(group) {
    stop()
    setError('')
    try {
      const ctx = (context.current ??= new AudioContext())
      const run = { voices: new Set(), bus: ctx.createGain() }
      active.current = run
      run.bus.connect(ctx.destination)
      await ctx.resume()
      if (active.current !== run) return
      const events = score.events.filter((e) => !group || e.group === group)
      const pulse = (events[0].duration * 60) / (score.ticksPerQuarter * score.exercise.bpm)
      const length = pulse * events.length
      const start = ctx.currentTime + 0.035
      let next = start
      const first = score.events.indexOf(events[0])
      run.seconds = () => first * pulse + (Math.max(0, ctx.currentTime - start) % length)
      function schedule() {
        for (const [i, event] of events.entries()) {
          const when = next + i * pulse
          for (const pitch of event.pitches) {
            const voice = ctx.createOscillator()
            const amp = ctx.createGain()
            voice.type = 'triangle'
            voice.frequency.value = 440 * 2 ** ((pitch.midi - 69) / 12)
            amp.gain.setValueAtTime(0, when)
            amp.gain.linearRampToValueAtTime(0.19 / Math.sqrt(event.pitches.length), when + 0.008)
            amp.gain.exponentialRampToValueAtTime(0.0001, when + pulse * 0.98)
            voice.connect(amp).connect(run.bus)
            run.voices.add(voice)
            voice.onended = () => run.voices.delete(voice)
            voice.start(when)
            voice.stop(when + pulse)
          }
        }
        next += length
      }
      schedule()
      clock.notify('play')
      let last = -1
      function tick() {
        if (active.current !== run) return
        const now = ctx.currentTime
        if (now >= next && !repeat.current) return stop()
        if (repeat.current && now >= next - 0.06) {
          if (now > next) next = now
          schedule()
        }
        const index = Math.floor(Math.max(0, now - start) / pulse) % events.length
        if (last !== index) {
          if (last > index) clock.notify('seek')
          setPosition({
            group: events[index].group,
            index: index + 1,
            total: events.length,
            event: first + index,
          })
          last = index
        }
        run.frame = requestAnimationFrame(tick)
      }
      tick()
    } catch {
      stop()
      setError('Audio unavailable. Check your browser sound permissions.')
    }
  }
  return {
    clock,
    position,
    play,
    stop,
    error,
    loop,
    toggleLoop() {
      repeat.current = !repeat.current
      setLoop(repeat.current)
    },
  }
}

import { winds } from '../src/study.js'
import { bowed } from '../src/technique.js'
import { stringPart } from './string-audio.js'
import { isUnpitched } from '../src/fretted.js'
import { percussionBuffer, playPercussion } from './percussion.js'
import { tickAtTime, timeAtTick, ticksPerQuarter } from '../src/timing.js'
import { graceCues, playSnare, snareBuffer, snareCues } from './snare.js'
import { useRef, useState, useEffect } from 'react'

// Resolve ties before clipping a selection. Starting on a held bar should
// sound the remainder of the note, and stopping there should not sound past it.
function soundingPart(events, start, end) {
  const attacks = []
  for (const event of events) {
    if (event.tie === 'continue' || event.tie === 'stop') {
      attacks.at(-1).duration += event.duration
      if (event.dynamic) (attacks.at(-1).dynamicTimeline ??= []).push(event)
    } else {
      attacks.push({ ...event })
    }
  }
  return attacks.flatMap(event => {
    const onset = Math.max(start, event.onset)
    const release = Math.min(end, event.onset + event.duration)
    const latest = event.dynamicTimeline?.findLast(point => point.onset <= onset)
    const dynamicTimeline = event.dynamicTimeline?.filter(point => point.onset > onset && point.onset < release)
    return release > onset ? [{ ...event, onset, duration: release - onset,
      dynamic: latest?.dynamic ?? event.dynamic, dynamicTimeline }] : []
  })
}

let stopActive

// Schedule each pass on the audio clock. The UI cursor follows the same clock.
export function usePlayback(score) {
  const [position, setPosition] = useState(null)
  const [error, setError] = useState('')
  const [loop, setLoop] = useState(false)
  const repeat = useRef(false)
  const active = useRef(null)
  const context = useRef(null)
  const click = useRef(null)
  const snare = useRef(null)
  const percussionBuffers = useRef(new Map())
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
      if (stopActive === run.stop) stopActive = undefined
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
  async function play(group, task) {
    stop()
    stopActive?.()
    setError('')
    try {
      const ctx = (context.current ??= new AudioContext())
      const run = { voices: new Set(), bus: ctx.createGain(), stop }
      active.current = run
      stopActive = stop
      run.bus.connect(ctx.destination)
      await ctx.resume()
      if (active.current !== run) return
      const events = score.events.filter((e) => !group || e.group === group)
      const seconds = 60 / (ticksPerQuarter(score) * score.exercise.bpm)
      const offset = events[0].onset
      const multiVoice = score.instrument === 'percussion'
      const offsetTime = timeAtTick(score, offset)
      const end = multiVoice ? score.bars[group ? group - 1 : score.bars.length - 1] : events.at(-1)
      const parts = score.parts?.map(part => soundingPart(part.events, offset, end.onset + end.duration))
      const length = multiVoice ? timeAtTick(score, end.onset + end.duration) - offsetTime
        : (end.onset + end.duration - offset) * seconds
      const percussion = multiVoice || score.instrument === 'snare'
      const firstClick = ctx.currentTime + (percussion ? 0.15 : 0.035)
      const countIn = task?.countIn ? task.bar * seconds : 0
      const start = firstClick + countIn
      const responseStart = start + length
      const finish = responseStart + (task?.bars ?? 0) * (task?.bar ?? 0) * seconds
      let cues = []
      let previousStroke
      const previousByVoice = new Map()
      let percussionStart = start
      let nextPercussionStart = start
      let next = start
      const first = score.events.indexOf(events[0])
      function elapsed(now) {
        if (!percussion) return Math.max(0, now - start) % length
        return Math.min(length, Math.max(0, now - percussionStart))
      }
      run.seconds = () => offsetTime + elapsed(ctx.currentTime)
      function sound(voice, peak, when, pulse, attack, pan, sustain = false, arco = false, envelope) {
        const amp = ctx.createGain()
        amp.gain.setValueAtTime(0, when)
        amp.gain.linearRampToValueAtTime(peak, when + attack)
        if (envelope?.length) {
          for (const point of envelope) amp.gain.linearRampToValueAtTime(point.gain, point.time)
          amp.gain.setValueAtTime(envelope.at(-1).gain, Math.max(envelope.at(-1).time, when + pulse * 0.9))
        } else if (arco) {
          amp.gain.setValueAtTime(peak, when + pulse * 0.84)
        } else if (sustain && pulse > 0.25) {
          amp.gain.exponentialRampToValueAtTime(peak * 0.24, when + 0.18)
          amp.gain.setValueAtTime(peak * 0.24, when + pulse * 0.98 - 0.06)
        }
        amp.gain.exponentialRampToValueAtTime(0.0001, when + pulse * 0.98)
        voice.connect(amp)
        if (pan) amp.connect(pan).connect(run.bus)
        else amp.connect(run.bus)
        run.voices.add(voice)
        voice.onended = () => run.voices.delete(voice)
        voice.start(when)
        voice.stop(when + pulse)
      }
      function mutedStroke(when, accent) {
        const voice = ctx.createBufferSource()
        if (!click.current) {
          click.current = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.032), ctx.sampleRate)
          const noise = click.current.getChannelData(0)
          for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
        }
        voice.buffer = click.current
        sound(voice, accent ? 0.3 : 0.18, when, 0.03, 0.002)
      }
      function schedule() {
        if (multiVoice) {
          nextPercussionStart = next
          for (const [index, event] of events.entries()) {
            if (event.rest || event.tie === 'stop' || event.tie === 'continue') continue
            const when = next + timeAtTick(score, event.onset) - offsetTime
            const grace = graceCues(event, when, previousByVoice.get(event.voice) ?? -Infinity)
            let buffer = percussionBuffers.current.get(event.voice)
            if (!buffer) {
              buffer = percussionBuffer(ctx, event.voice)
              percussionBuffers.current.set(event.voice, buffer)
            }
            for (const cue of [...grace, { ...event, when }]) {
              playPercussion(ctx, buffer, event.voice, cue, sound)
              cues.push({ ...cue, voice: event.voice, index })
            }
            previousByVoice.set(event.voice, when)
          }
          cues.sort((a, b) => a.when - b.when)
          next += length
          return
        }
        if (percussion) {
          nextPercussionStart = next
          const batch = snareCues(events, seconds, next, previousStroke)
          if (!snare.current) snare.current = snareBuffer(ctx)
          for (const cue of batch)
            if (cue.hand) playSnare(ctx, snare.current, cue, sound)
          previousStroke = batch.findLast(cue => cue.hand)?.when ?? previousStroke
          cues.push(...batch)
          next += length
          return
        }
        if (score.patternId.startsWith('P18-') || Object.hasOwn(bowed, score.instrument) ||
            score.instrument === 'voice' || Object.hasOwn(winds, score.instrument)) {
          for (const line of parts) stringPart(ctx, line, score.instrument, sound,
            event => next + (event.onset - offset) * seconds, seconds)
          next += length
          return
        }
        for (const line of parts ?? [events]) {
          for (const [i, event] of line.entries()) {
            if (event.tie === 'stop' || event.tie === 'continue') continue
            let duration = event.duration
            if (!parts && event.tie === 'start')
              for (let j = i + 1; line[j]?.tie; j++) {
                duration += line[j].duration
                if (line[j].tie === 'stop') break
              }
            const pulse = duration * seconds
            const when = next + (event.onset - offset) * seconds
            if (event.percussionCue) {
              const name = event.percussionCue
              if (!percussionBuffers.current.has(name)) percussionBuffers.current.set(name, percussionBuffer(ctx, name))
              playPercussion(ctx, percussionBuffers.current.get(name), name, { ...event, when }, sound)
              continue
            }
            if (event.mute || isUnpitched(event.technique)) {
              mutedStroke(when, event.accent)
              continue
            }
            if (event.technique === 'slap') mutedStroke(when, false)
            const gate = { 'palm-mute': 0.35, staccato: 0.48 }[event.technique ?? event.articulation] ?? 1
            const pitches = event.stroke
              ? [...event.pitches].sort((a, b) => event.stroke === 'D' ? b.string - a.string : a.string - b.string)
              : event.pitches
            for (const [j, pitch] of pitches.entries()) {
              const voice = ctx.createOscillator()
              voice.type = event.technique === 'harmonic' ? 'sine' : event.technique === 'pop' ? 'sawtooth' : 'triangle'
              voice.frequency.value = 440 * 2 ** ((pitch.midi - 69) / 12)
              const spread = event.stroke ? j * Math.min(0.006, pulse / (2 * pitches.length)) : 0
              const length = (pulse - spread) * gate
              const gain = event.technique === 'pop' ? 0.22 : event.accent ? 0.34 : 0.19
              sound(voice, gain / Math.sqrt(pitches.length), when + spread,
                length, Math.min(0.008, length / 2), undefined, Boolean(parts && (event.tie || event.technique === 'let-ring')))
            }
          }
        }
        next += length
      }
      function countBar(at) {
        task.beatTicks.forEach((beat, i) => {
          const voice = ctx.createOscillator()
          voice.frequency.value = i === 0 ? 1400 : 950
          sound(voice, 0.11, at + beat * seconds, 0.045, 0.002)
        })
      }
      if (countIn) countBar(firstClick)
      for (let bar = 0; bar < (task?.bars ?? 0); bar++)
        countBar(responseStart + bar * task.bar * seconds)
      schedule()
      clock.notify('play')
      let last = -1
      let lastCue = null
      let lastTick = -1
      function tick() {
        if (active.current !== run) return
        const now = ctx.currentTime
        if (task && now < start) {
          setPosition({ phase: 'Count-in' })
          run.frame = requestAnimationFrame(tick)
          return
        }
        if (now >= next && !repeat.current) {
          if (!task || now >= finish) return stop()
          setPosition({ phase: 'Your turn' })
          run.frame = requestAnimationFrame(tick)
          return
        }
        if (percussion && now >= nextPercussionStart) percussionStart = nextPercussionStart
        if (repeat.current && now >= next - (percussion ? 0.15 : 0.06)) {
          next = Math.max(next, now + (percussion ? 0.075 : 0))
          schedule()
        }
        if (multiVoice) {
          const currentTick = tickAtTime(score, offsetTime + elapsed(now))
          const currentBar = group ?? score.bars.findLastIndex(bar => bar.onset <= currentTick) + 1
          const index = events.findLastIndex(e => e.onset <= currentTick)
          const markers = Object.fromEntries(score.voices.map(name => {
            const cue = cues.findLast(cue => cue.voice === name && cue.when <= now)
            const latest = events.findLastIndex(e => e.voice === name && e.onset <= currentTick)
            const visible = cue && (cue.grace !== undefined ||
              (latest === cue.index && currentTick < events[latest].onset + events[latest].duration))
            return [name, visible ? { event: first + cue.index, grace: cue.grace } : null]
          }))
          if (currentTick < lastTick) clock.notify('seek')
          lastTick = currentTick
          setPosition({ group: currentBar, tick: currentTick, markers, index: index + 1, total: events.length })
          const previousPass = cues.findIndex(cue => cue.when >= percussionStart - 0.061)
          if (previousPass > 0) cues = cues.slice(previousPass)
          run.frame = requestAnimationFrame(tick)
          return
        }
        const index = events.findLastIndex(
          (e) => (e.onset - offset) * seconds <= elapsed(now),
        )
        if (percussion) {
          const played = cues.findLastIndex(cue => cue.when <= now)
          const cue = cues[played] ?? null
          if (played > 0) cues = cues.slice(played)
          if (index < last) clock.notify('seek')
          if (cue !== lastCue || last < 0) {
            const current = cue?.index ?? 0
            setPosition({ group: events[current].group, index: current + 1, total: events.length,
              event: cue?.hand ? first + current : null, grace: cue?.grace })
            lastCue = cue
          }
          last = index
        } else if (last !== index) {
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

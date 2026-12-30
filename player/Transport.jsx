import React from 'react'
import { FlipHorizontal2, Play, Repeat2, Square } from 'lucide-react'
import { percussionVoices } from '../src/voices.js'
import { Tempo } from './Controls.jsx'
import { pretty } from './format.js'
import { groupSummary, activeHarmony } from './PlayingGuide.jsx'
import { stickingText } from './sticking.js'

export function Transport({ score, player, tempo, reverse, reverseReason, onReverse }) {
  const { position } = player
  const groups = Array.from(new Set(score.events.map(e => e.group)))
  const percussion = score.instrument === 'percussion'
  const sticking = score.instrument === 'snare'
  return (
    <section className="transport" aria-label="Playback">
      <div className="playrow">
        <button
          className="play"
          aria-label={position ? 'Stop' : 'Play exercise'}
          onClick={() => (position ? player.stop() : player.play())}
        >
          {position ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
          {position ? 'Stop' : 'Play'}
        </button>
        <p className="track">
          {score.bars ? [...new Set(score.bars.map(bar => bar.meter.join('/')))].join(' → ')
            : score.exercise.meter.join('/')} time
        </p>
        <div className="play-options">
          {tempo && <Tempo {...tempo} />}
          <button
            className="loop flip"
            aria-label="Reverse passage"
            aria-pressed={reverse}
            disabled={Boolean(reverseReason)}
            title={reverseReason ?? (reverse ? 'Restore forward order' : 'Reverse passage')}
            onClick={onReverse}
          >
            <FlipHorizontal2 size={19} /> Reverse
          </button>
          <button className="loop" aria-pressed={player.loop} onClick={player.toggleLoop}>
            <Repeat2 size={19} /> Loop
          </button>
        </div>
      </div>
      {reverseReason && <p className="reverse-reason">{reverseReason}</p>}
      <div className="groups">
        {groups.map((g) => {
          const events = score.events.filter((e) => e.group === g)
          const harmony = events[0].harmony ?? activeHarmony(score, g)
          const notes = percussion ? score.voices.filter(name =>
            events.some(e => e.voice === name && !e.rest)).map(name => percussionVoices[name].label).join(' · ')
            : sticking ? events.map(stickingText).join(' ')
            : score.parts ? groupSummary(score, g) : events
            .flatMap((e) => (e.pitches.length ? e.pitches.map((n) => pretty(n.name)) : ['–']))
            .join(' ')
          const groupName = score.groups?.find(group => group.group === g)?.label
          const pickup = score.measures?.some(measure => measure.implicit && measure.onset === events[0].onset)
          const label = percussion ? 'Bar ' : sticking ? 'Figure ' : 'Group '
          return (
            <button
              key={g}
              className={position?.group === g ? 'current' : ''}
              onClick={() => player.play(g)}
              title={'Play ' + label.toLowerCase() + g}
            >
              <strong>{pickup ? 'Pickup' : harmony ? pretty(harmony.symbol) : groupName ?? label + g}</strong>
              <span>{notes}</span>
            </button>
          )
        })}
      </div>
      <div
        className="progress"
        style={{ width: position ? (100 * position.index) / position.total + '%' : '0%' }}
      />
    </section>
  )
}

import React from 'react'
import { createRoot } from 'react-dom/client'
import { PatternPlayer, patternText } from '@creative-ranges-foundation/pattern-player'
import type { PatternData, ScoreProps, TilesProps } from '@creative-ranges-foundation/pattern-player'
import '@creative-ranges-foundation/pattern-player/style.css'
import { PepperScore, type PepperScoreSettings } from 'fixture-score'
import { CrfTiles, type CrfTilesProps } from 'crftiles'
import 'fixture-score.css'
import 'crftiles/style.css'

const Score = ({ settings, ...props }: ScoreProps) => <PepperScore {...props}
  settings={settings as PepperScoreSettings} audio={false} persist={false} chrome="none"
  verovioBaseUrl={new URL('/verovio/', location.href).href} />
const Tiles = ({ doc, ...props }: TilesProps) => <CrfTiles {...props} doc={doc as CrfTilesProps['doc']} mode="static" chrome="none" audio={false} />
const params = new URLSearchParams(location.search)
if (params.has('dark')) document.body.classList.add('dark')
const pattern: PatternData = JSON.parse(document.getElementById('pattern-data')!.textContent!)
const pitched = pattern.id === 'P02-005'
const initialKey = params.get('key') ?? (pitched ? 'D' : undefined)
const initialBpm = params.has('bpm') ? Number(params.get('bpm')) : pitched ? 85 : undefined
declare global {
  interface Window { description: string }
}
window.description = patternText(pattern, initialKey, initialBpm)
const player = (key: string) => <PatternPlayer key={key}
  {...{ pattern, initialKey, initialBpm }}
  Score={params.has('fallback') ? undefined : Score} Tiles={Tiles} />
createRoot(document.querySelector('.player-fixture')!).render(
  <>{player('first')}{params.has('pair') && player('second')}</>
)

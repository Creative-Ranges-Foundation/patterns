import type { ComponentType, ReactElement } from 'react'

export interface Controls {
  keys: string[]
  tempo: { min: number; max: number; default: number } | null
  tiles: boolean
}

export interface Story {
  what: string
  why: string
  where: string
  who?: string
  when?: string
  hear?: { work: string; by: string; note?: string }[]
  difference?: string
  sources?: { title: string; url: string; supports: string[] }[]
  status?: 'approved'
}

export interface PatternData {
  id: string
  title: string
  level: string
  document: object
  controls: Controls
  story: Story | null
}

export interface ClockEvent {
  type: 'play' | 'pause' | 'seek' | 'rate'
  time: number
}

export interface Clock {
  now(): number
  readonly playing: boolean
  subscribe(listener: (event: ClockEvent) => void): () => void
}

export interface ScoreProps {
  musicXml: string
  clock: Clock
  settings: object
  onRender(): void
  onError(error: unknown): void
}

export interface TilesProps {
  doc: object
  tileSize: number
  onError(error: unknown): void
}

export interface PatternPlayerProps {
  pattern: PatternData
  initialKey?: string
  initialBpm?: number
  Score?: ComponentType<ScoreProps>
  Tiles?: ComponentType<TilesProps>
}

export function PatternPlayer(props: PatternPlayerProps): ReactElement
export function patternText(pattern: PatternData, key?: string, bpm?: number): string

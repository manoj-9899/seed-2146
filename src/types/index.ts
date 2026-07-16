export type QualityMode = "high" | "balanced" | "lite"

export type ChapterId =
  | "prologue"
  | "awakening"
  | "archive"
  | "anatomy"
  | "cultivation"
  | "growth"
  | "living-vault"
  | "epilogue"

export interface ChapterConfig {
  readonly id: ChapterId
  readonly index: number
  readonly title: string
  readonly label: string
  readonly active: boolean
}

export interface Capabilities {
  readonly webgl: boolean
  readonly touch: boolean
  readonly reducedMotion: boolean
  readonly deviceMemory: number
  readonly cores: number
  readonly maxDpr: number
}

export interface QualitySettings {
  readonly dpr: number
  readonly particleCount: number
  readonly seedDetail: number
  readonly grain: boolean
}

export interface PointerState {
  x: number
  y: number
  active: boolean
}

export interface PersistedState {
  version: number
  quality: QualityMode | null
  audioEnabled: boolean
  reducedMotion: boolean | null
  visits: number
}

export interface AppStateShape {
  quality: QualityMode
  audioEnabled: boolean
  reducedMotion: boolean
  paused: boolean
  loaded: boolean
  chapter: ChapterId
  pointer: PointerState
}

export interface AppEventMap {
  "state:change": Partial<AppStateShape>
  "quality:change": QualityMode
  "audio:change": boolean
  "reducedMotion:change": boolean
  "loading:progress": { progress: number; status: string; coord: string }
  "loading:complete": void
  "chapter:change": ChapterId
  "resize": { width: number; height: number; dpr: number }
  "visibility:change": boolean
  "pointer:move": PointerState
  "tick": { time: number; delta: number }
  "settings:open": void
  "settings:close": void
}

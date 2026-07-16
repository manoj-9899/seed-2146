import type { PersistedState } from "../types"

const KEY = "seed2146"
const VERSION = 1

const DEFAULT: PersistedState = {
  version: VERSION,
  quality: null,
  audioEnabled: false,
  reducedMotion: null,
  visits: 0,
}

export class PersistenceManager {
  private cache: PersistedState

  constructor() {
    this.cache = this.read()
    this.cache.visits += 1
    this.write()
  }

  private read(): PersistedState {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return { ...DEFAULT }
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      if (parsed.version !== VERSION) return { ...DEFAULT }
      return { ...DEFAULT, ...parsed, version: VERSION }
    } catch {
      return { ...DEFAULT }
    }
  }

  private write(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.cache))
    } catch {
      /* storage unavailable; ignore */
    }
  }

  get(): Readonly<PersistedState> {
    return this.cache
  }

  patch(patch: Partial<PersistedState>): void {
    this.cache = { ...this.cache, ...patch, version: VERSION }
    this.write()
  }
}

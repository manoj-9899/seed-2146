import type { AppStateShape } from "../types"
import type { EventBus } from "./EventBus"

export class AppState {
  private state: AppStateShape

  constructor(
    private bus: EventBus,
    initial: AppStateShape,
  ) {
    this.state = initial
  }

  get(): Readonly<AppStateShape> {
    return this.state
  }

  set(patch: Partial<AppStateShape>): void {
    let changed = false
    for (const key of Object.keys(patch) as (keyof AppStateShape)[]) {
      if (this.state[key] !== patch[key]) {
        changed = true
        break
      }
    }
    if (!changed) return
    this.state = { ...this.state, ...patch }
    this.bus.emit("state:change", patch)
  }
}

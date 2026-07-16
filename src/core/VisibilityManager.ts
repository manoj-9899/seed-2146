import type { EventBus } from "../app/EventBus"

export class VisibilityManager {
  constructor(private bus: EventBus) {}

  init(): void {
    document.addEventListener("visibilitychange", this.onChange)
  }

  destroy(): void {
    document.removeEventListener("visibilitychange", this.onChange)
  }

  private onChange = (): void => {
    this.bus.emit("visibility:change", document.visibilityState === "visible")
  }
}

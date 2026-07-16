import type { EventBus } from "../app/EventBus"

export class AnimationManager {
  private raf = 0
  private last = 0
  private running = false

  constructor(private bus: EventBus) {}

  start(): void {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  stop(): void {
    this.running = false
    if (this.raf) cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private loop = (now: number): void => {
    if (!this.running) return
    const delta = Math.min((now - this.last) / 1000, 0.1)
    this.last = now
    this.bus.emit("tick", { time: now / 1000, delta })
    this.raf = requestAnimationFrame(this.loop)
  }
}

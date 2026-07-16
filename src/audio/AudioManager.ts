import type { EventBus } from "../app/EventBus"

// Gesture-gated ambient drone. No autoplay: context is created only after a
// user gesture enables sound.
export class AudioManager {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private nodes: OscillatorNode[] = []
  private enabled = false

  constructor(private bus: EventBus) {}

  isEnabled(): boolean {
    return this.enabled
  }

  toggle(): boolean {
    this.enabled ? this.disable() : this.enable()
    return this.enabled
  }

  private enable(): void {
    try {
      if (!this.ctx) this.build()
      void this.ctx?.resume()
      this.enabled = true
      this.bus.emit("audio:change", true)
    } catch {
      this.enabled = false
    }
  }

  private disable(): void {
    this.enabled = false
    void this.ctx?.suspend()
    this.bus.emit("audio:change", false)
  }

  private build(): void {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    this.ctx = new Ctx()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.05
    this.master.connect(this.ctx.destination)

    const freqs = [55, 82.4, 110]
    for (const f of freqs) {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = f
      gain.gain.value = 0.4
      const lfo = this.ctx.createOscillator()
      const lfoGain = this.ctx.createGain()
      lfo.frequency.value = 0.08 + Math.random() * 0.06
      lfoGain.gain.value = 0.15
      lfo.connect(lfoGain).connect(gain.gain)
      osc.connect(gain).connect(this.master)
      osc.start()
      lfo.start()
      this.nodes.push(osc, lfo)
    }
  }

  setVisible(visible: boolean): void {
    if (!this.ctx) return
    if (visible && this.enabled) void this.ctx.resume()
    else void this.ctx.suspend()
  }

  destroy(): void {
    this.nodes.forEach((n) => {
      try {
        n.stop()
      } catch {
        /* already stopped */
      }
    })
    this.nodes = []
    void this.ctx?.close()
    this.ctx = null
  }
}

import type { EventBus } from "../app/EventBus"
import type { QualityMode } from "../types"
import { SPECIMEN } from "../data/content"
import { SettingsPanel } from "./SettingsPanel"

interface InterfaceInit {
  quality: QualityMode
  reducedMotion: boolean
  audioEnabled: boolean
}

export class InterfaceController {
  private root: HTMLElement
  private settings: SettingsPanel
  private audioBtn!: HTMLButtonElement

  constructor(
    parent: HTMLElement,
    private bus: EventBus,
    init: InterfaceInit,
  ) {
    this.root = document.createElement("div")
    this.root.className = "interface"
    this.root.setAttribute("data-loading", "true")
    parent.appendChild(this.root)
    this.build(init)
    this.settings = new SettingsPanel(this.root, bus, init)
    this.bind()

    this.bus.on("loading:complete", () => this.reveal())
    this.bus.on("audio:change", (on) => this.setAudioLabel(on))
  }

  private build(init: InterfaceInit): void {
    this.root.innerHTML = `
      <div class="frame" aria-hidden="true">
        <span class="frame__corner frame__corner--tl"></span>
        <span class="frame__corner frame__corner--tr"></span>
        <span class="frame__corner frame__corner--bl"></span>
        <span class="frame__corner frame__corner--br"></span>
        <span class="frame__tick frame__tick--top"></span>
        <span class="frame__tick frame__tick--bottom"></span>
      </div>

      <p class="sr-only">${SPECIMEN.seed}. ${SPECIMEN.title}. ${SPECIMEN.status.replace("//", "")}. ${SPECIMEN.integrity.replace("//", "")}.</p>

      <header class="hud hud--top">
        <p class="mono">${SPECIMEN.seed}</p>
        <p class="mono dim">${SPECIMEN.id}</p>
      </header>

      <div class="hud hud--title">
        <h1 class="title text-balance">${SPECIMEN.title}</h1>
        <p class="dormant mono dim">${SPECIMEN.dormantMessage}</p>
      </div>

      <footer class="hud hud--bottom">
        <dl class="readout">
          <div><dt class="mono dim">STATUS</dt><dd class="mono">DORMANT</dd></div>
          <div><dt class="mono dim">INTEGRITY</dt><dd class="mono">99.73%</dd></div>
        </dl>
        <div class="controls">
          <button class="btn" data-audio aria-pressed="${init.audioEnabled}">
            ${init.audioEnabled ? "SOUND ON" : "SOUND OFF"}
          </button>
          <button class="btn" data-settings aria-haspopup="dialog">SETTINGS</button>
        </div>
      </footer>
    `
    this.audioBtn = this.root.querySelector("[data-audio]") as HTMLButtonElement
  }

  private bind(): void {
    this.audioBtn.addEventListener("click", () =>
      this.bus.emit("audio:change", !this.isAudioOn()),
    )
    this.root
      .querySelector("[data-settings]")
      ?.addEventListener("click", () => this.settings.toggle())
  }

  private isAudioOn(): boolean {
    return this.audioBtn.getAttribute("aria-pressed") === "true"
  }

  private setAudioLabel(on: boolean): void {
    this.audioBtn.setAttribute("aria-pressed", String(on))
    this.audioBtn.textContent = on ? "SOUND ON" : "SOUND OFF"
  }

  syncQuality(q: QualityMode): void {
    this.settings.setQualityChecked(q)
  }

  syncReducedMotion(v: boolean): void {
    this.settings.setReducedChecked(v)
  }

  private reveal(): void {
    this.root.setAttribute("data-loading", "false")
  }

  destroy(): void {
    this.settings.destroy()
    this.root.remove()
  }
}

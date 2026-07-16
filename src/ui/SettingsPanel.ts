import type { EventBus } from "../app/EventBus"
import type { QualityMode } from "../types"

interface SettingsInit {
  quality: QualityMode
  reducedMotion: boolean
}

export class SettingsPanel {
  private el: HTMLElement
  private open = false
  private lastFocus: HTMLElement | null = null

  constructor(
    root: HTMLElement,
    private bus: EventBus,
    init: SettingsInit,
  ) {
    this.el = document.createElement("div")
    this.el.className = "settings"
    this.el.setAttribute("role", "dialog")
    this.el.setAttribute("aria-modal", "true")
    this.el.setAttribute("aria-label", "Experience settings")
    this.el.hidden = true
    this.el.innerHTML = `
      <div class="settings__backdrop" data-close></div>
      <div class="settings__panel">
        <header class="settings__head">
          <h2 class="settings__title mono">SETTINGS</h2>
          <button class="btn btn--close" data-close aria-label="Close settings">ESC</button>
        </header>
        <fieldset class="settings__group">
          <legend class="mono dim">RENDER QUALITY</legend>
          <div class="settings__options" role="radiogroup" aria-label="Render quality">
            ${(["high", "balanced", "lite"] as QualityMode[])
              .map(
                (q) => `
              <button class="chip" role="radio" data-quality="${q}"
                aria-checked="${q === init.quality}">${q.toUpperCase()}</button>`,
              )
              .join("")}
          </div>
        </fieldset>
        <fieldset class="settings__group">
          <legend class="mono dim">MOTION</legend>
          <label class="switch">
            <input type="checkbox" data-reduced ${init.reducedMotion ? "checked" : ""} />
            <span class="mono">Reduce motion</span>
          </label>
        </fieldset>
      </div>
    `
    root.appendChild(this.el)
    this.bind()
  }

  private bind(): void {
    this.el.querySelectorAll("[data-close]").forEach((b) =>
      b.addEventListener("click", () => this.close()),
    )
    this.el.querySelectorAll<HTMLButtonElement>("[data-quality]").forEach((b) => {
      b.addEventListener("click", () => {
        const q = b.dataset.quality as QualityMode
        this.setQualityChecked(q)
        this.bus.emit("quality:change", q)
      })
    })
    const reduced = this.el.querySelector<HTMLInputElement>("[data-reduced]")
    reduced?.addEventListener("change", () =>
      this.bus.emit("reducedMotion:change", reduced.checked),
    )
    document.addEventListener("keydown", this.onKey)
  }

  private onKey = (e: KeyboardEvent): void => {
    if (e.key === "Escape" && this.open) this.close()
  }

  setQualityChecked(q: QualityMode): void {
    this.el.querySelectorAll<HTMLButtonElement>("[data-quality]").forEach((b) =>
      b.setAttribute("aria-checked", String(b.dataset.quality === q)),
    )
  }

  setReducedChecked(v: boolean): void {
    const reduced = this.el.querySelector<HTMLInputElement>("[data-reduced]")
    if (reduced) reduced.checked = v
  }

  toggle(): void {
    this.open ? this.close() : this.show()
  }

  show(): void {
    this.lastFocus = document.activeElement as HTMLElement
    this.el.hidden = false
    this.open = true
    this.bus.emit("settings:open", undefined)
    const first = this.el.querySelector<HTMLElement>(".btn--close")
    first?.focus()
  }

  close(): void {
    if (!this.open) return
    this.el.hidden = true
    this.open = false
    this.bus.emit("settings:close", undefined)
    this.lastFocus?.focus()
  }

  destroy(): void {
    document.removeEventListener("keydown", this.onKey)
    this.el.remove()
  }
}

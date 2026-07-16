import { gsap } from "gsap"
import type { EventBus } from "../app/EventBus"
import { LOADING_STATUSES, LOADING_COORDS } from "../data/content"

export class LoadingScreen {
  private el: HTMLElement
  private line: HTMLElement
  private num: HTMLElement
  private status: HTMLElement
  private coord: HTMLElement
  private offBus: () => void

  constructor(
    root: HTMLElement,
    private bus: EventBus,
    private reducedMotion: boolean,
  ) {
    this.el = document.createElement("div")
    this.el.className = "loader"
    this.el.setAttribute("role", "status")
    this.el.setAttribute("aria-live", "polite")
    this.el.innerHTML = `
      <div class="loader__inner">
        <p class="loader__coord mono" data-coord>${LOADING_COORDS[0] ?? ""}</p>
        <div class="loader__bar"><span class="loader__fill" data-fill></span></div>
        <div class="loader__row">
          <p class="loader__status mono" data-status>${LOADING_STATUSES[0] ?? ""}</p>
          <p class="loader__num mono" data-num>0%</p>
        </div>
      </div>
    `
    root.appendChild(this.el)
    this.line = this.el.querySelector("[data-fill]") as HTMLElement
    this.num = this.el.querySelector("[data-num]") as HTMLElement
    this.status = this.el.querySelector("[data-status]") as HTMLElement
    this.coord = this.el.querySelector("[data-coord]") as HTMLElement

    this.offBus = this.bus.on("loading:progress", (p) => this.onProgress(p))
  }

  private onProgress(p: { progress: number; status: string; coord: string }): void {
    const pct = Math.round(p.progress * 100)
    this.line.style.transform = `scaleX(${p.progress})`
    this.num.textContent = `${pct}%`
    if (this.status.textContent !== p.status) this.status.textContent = p.status
    if (this.coord.textContent !== p.coord) this.coord.textContent = p.coord
  }

  run(onComplete: () => void): void {
    const state = { p: 0, index: 0 }
    const total = LOADING_STATUSES.length
    const emit = () => {
      const idx = Math.min(Math.floor(state.p * total), total - 1)
      this.bus.emit("loading:progress", {
        progress: state.p,
        status: LOADING_STATUSES[idx] ?? "",
        coord: LOADING_COORDS[idx] ?? "",
      })
    }
    const finish = () => {
      this.bus.emit("loading:complete", undefined)
      gsap.to(this.el, {
        opacity: 0,
        duration: this.reducedMotion ? 0.2 : 0.8,
        ease: "power2.inOut",
        onComplete: () => {
          this.el.remove()
          this.offBus()
          onComplete()
        },
      })
    }

    if (this.reducedMotion) {
      state.p = 1
      emit()
      finish()
      return
    }

    gsap.to(state, {
      p: 1,
      duration: 2.2,
      ease: "power1.inOut",
      onUpdate: emit,
      onComplete: finish,
    })
  }
}

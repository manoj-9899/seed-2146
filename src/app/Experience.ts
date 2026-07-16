import type { AppStateShape, Capabilities, QualityMode } from "../types"
import { EventBus } from "./EventBus"
import { AppState } from "./AppState"
import { Renderer } from "../core/Renderer"
import {
  autoQuality,
  qualitySettings,
} from "../core/PerformanceManager"
import { PersistenceManager } from "../core/PersistenceManager"
import { AnimationManager } from "../core/AnimationManager"
import { VisibilityManager } from "../core/VisibilityManager"
import { ScrollManager } from "../core/ScrollManager"
import { SceneManager } from "../scenes/SceneManager"
import { ChapterController } from "../chapters/ChapterController"
import { AudioManager } from "../audio/AudioManager"
import { InterfaceController } from "../ui/InterfaceController"
import { LoadingScreen } from "../ui/LoadingScreen"

export class Experience {
  private bus = new EventBus()
  private state: AppState
  private persistence: PersistenceManager
  private renderer: Renderer
  private scenes: SceneManager
  private animation: AnimationManager
  private visibility: VisibilityManager
  private scroll: ScrollManager
  private chapters: ChapterController
  private audio: AudioManager
  private ui: InterfaceController
  private loader: LoadingScreen
  private stage: HTMLElement
  private resizeQueued = false

  constructor(
    private root: HTMLElement,
    private cap: Capabilities,
  ) {
    this.persistence = new PersistenceManager()
    const persisted = this.persistence.get()

    const quality: QualityMode = persisted.quality ?? autoQuality(cap)
    const reducedMotion = persisted.reducedMotion ?? cap.reducedMotion

    const initial: AppStateShape = {
      quality,
      audioEnabled: false,
      reducedMotion,
      paused: false,
      loaded: false,
      chapter: "prologue",
      pointer: { x: 0, y: 0, active: false },
    }
    this.state = new AppState(this.bus, initial)

    this.stage = document.createElement("div")
    this.stage.className = "stage"
    this.stage.setAttribute("aria-hidden", "true")
    this.root.appendChild(this.stage)

    this.renderer = new Renderer(this.stage, qualitySettings(quality, cap).dpr)
    this.scenes = new SceneManager(this.renderer, qualitySettings(quality, cap))
    this.scenes.setReducedMotion(reducedMotion)

    this.animation = new AnimationManager(this.bus)
    this.visibility = new VisibilityManager(this.bus)
    this.scroll = new ScrollManager(reducedMotion)
    this.chapters = new ChapterController(this.bus)
    this.audio = new AudioManager(this.bus)

    this.ui = new InterfaceController(this.root, this.bus, {
      quality,
      reducedMotion,
      audioEnabled: false,
    })
    this.loader = new LoadingScreen(this.root, this.bus, reducedMotion)
  }

  init(): void {
    this.visibility.init()
    this.scroll.init()
    this.bindEvents()
    this.resize()
  }

  start(): void {
    this.init()
    this.animation.start()
    void this.chapters.get()
    this.loader.run(() => {
      this.state.set({ loaded: true })
    })
  }

  private bindEvents(): void {
    this.bus.on("tick", ({ time, delta }) => this.update(time, delta))
    this.bus.on("visibility:change", (visible) =>
      visible ? this.resume() : this.pause(),
    )
    this.bus.on("quality:change", (q) => this.applyQuality(q))
    this.bus.on("reducedMotion:change", (v) => this.applyReducedMotion(v))
    this.bus.on("audio:change", (on) => this.applyAudio(on))

    window.addEventListener("resize", this.onResize, { passive: true })
    window.addEventListener("orientationchange", this.onResize, { passive: true })

    if (!this.cap.touch) {
      window.addEventListener("pointermove", this.onPointer, { passive: true })
      window.addEventListener("pointerleave", this.onPointerLeave)
    }
  }

  private onResize = (): void => {
    if (this.resizeQueued) return
    this.resizeQueued = true
    requestAnimationFrame(() => {
      this.resizeQueued = false
      this.resize()
    })
  }

  private onPointer = (e: PointerEvent): void => {
    const x = (e.clientX / window.innerWidth) * 2 - 1
    const y = -((e.clientY / window.innerHeight) * 2 - 1)
    const pointer = { x, y, active: true }
    this.state.set({ pointer })
    this.bus.emit("pointer:move", pointer)
  }

  private onPointerLeave = (): void => {
    this.state.set({ pointer: { x: 0, y: 0, active: false } })
  }

  resize(): void {
    const width = window.innerWidth
    const height = window.innerHeight
    this.renderer.resize(width, height)
    this.scroll.refresh()
    this.bus.emit("resize", { width, height, dpr: this.renderer.renderer.getPixelRatio() })
  }

  update(time: number, delta: number): void {
    if (this.state.get().paused) return
    this.scroll.update(time)
    this.scenes.update(time, delta, this.state.get().pointer)
  }

  pause(): void {
    this.state.set({ paused: true })
    this.animation.stop()
    this.audio.setVisible(false)
  }

  resume(): void {
    if (!this.state.get().paused) return
    this.state.set({ paused: false })
    this.animation.start()
    this.audio.setVisible(true)
  }

  private applyQuality(q: QualityMode): void {
    const settings = qualitySettings(q, this.cap)
    this.renderer.setDpr(settings.dpr)
    this.scenes.setQuality(settings)
    this.state.set({ quality: q })
    this.persistence.patch({ quality: q })
    this.ui.syncQuality(q)
  }

  private applyReducedMotion(v: boolean): void {
    this.scenes.setReducedMotion(v)
    this.state.set({ reducedMotion: v })
    this.persistence.patch({ reducedMotion: v })
    this.ui.syncReducedMotion(v)
    document.documentElement.toggleAttribute("data-reduced-motion", v)
  }

  private applyAudio(on: boolean): void {
    const enabled = on ? this.enableAudio() : this.disableAudio()
    this.state.set({ audioEnabled: enabled })
    this.persistence.patch({ audioEnabled: enabled })
  }

  private enableAudio(): boolean {
    if (this.audio.isEnabled()) return true
    return this.audio.toggle()
  }

  private disableAudio(): boolean {
    if (!this.audio.isEnabled()) return false
    return this.audio.toggle()
  }

  destroy(): void {
    this.animation.stop()
    this.visibility.destroy()
    this.scroll.destroy()
    this.scenes.dispose()
    this.renderer.destroy()
    this.audio.destroy()
    this.ui.destroy()
    this.bus.clear()
    window.removeEventListener("resize", this.onResize)
    window.removeEventListener("orientationchange", this.onResize)
    window.removeEventListener("pointermove", this.onPointer)
    window.removeEventListener("pointerleave", this.onPointerLeave)
    this.stage.remove()
  }
}

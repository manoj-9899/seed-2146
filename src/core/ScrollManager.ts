import Lenis from "lenis"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export class ScrollManager {
  private lenis: Lenis | null = null

  constructor(private reducedMotion: boolean) {}

  init(): void {
    if (this.reducedMotion) return
    this.lenis = new Lenis({ smoothWheel: true })
    this.lenis.on("scroll", ScrollTrigger.update)
  }

  update(time: number): void {
    this.lenis?.raf(time * 1000)
  }

  refresh(): void {
    ScrollTrigger.refresh()
  }

  destroy(): void {
    this.lenis?.destroy()
    this.lenis = null
    ScrollTrigger.getAll().forEach((t) => t.kill())
  }
}

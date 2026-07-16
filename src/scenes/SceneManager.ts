import type { PointerState, QualitySettings } from "../types"
import type { Renderer } from "../core/Renderer"
import type { BaseScene } from "./BaseScene"
import { DormantSeedScene } from "./DormantSeedScene"

export class SceneManager {
  private active: BaseScene

  constructor(
    private renderer: Renderer,
    quality: QualitySettings,
  ) {
    this.active = new DormantSeedScene()
    this.active.init(quality)
  }

  update(time: number, delta: number, pointer: PointerState): void {
    this.active.update(time, delta, pointer)
    this.renderer.render(this.active.scene)
  }

  setReducedMotion(reduced: boolean): void {
    this.active.setReducedMotion(reduced)
  }

  setQuality(quality: QualitySettings): void {
    this.active.setQuality(quality)
  }

  dispose(): void {
    this.active.dispose()
  }
}

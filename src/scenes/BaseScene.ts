import { Scene } from "three"
import type { PointerState, QualitySettings } from "../types"

export abstract class BaseScene {
  readonly scene = new Scene()

  abstract init(quality: QualitySettings): void
  abstract update(time: number, delta: number, pointer: PointerState): void
  abstract setReducedMotion(reduced: boolean): void
  abstract setQuality(quality: QualitySettings): void
  abstract dispose(): void
}

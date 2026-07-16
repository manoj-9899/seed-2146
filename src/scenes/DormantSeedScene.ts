import {
  IcosahedronGeometry,
  BufferGeometry,
  BufferAttribute,
  Points,
  PointsMaterial,
  Mesh,
  ShaderMaterial,
  Color,
  Group,
  AdditiveBlending,
} from "three"
import type { PointerState, QualitySettings } from "../types"
import { BaseScene } from "./BaseScene"
import { createSeededRandom } from "../utils/seededRandom"
import { damp } from "../utils/math"
import vertexShader from "../shaders/seed/seed.vert.glsl?raw"
import fragmentShader from "../shaders/seed/seed.frag.glsl?raw"

export class DormantSeedScene extends BaseScene {
  private group = new Group()
  private seed: Mesh | null = null
  private particles: Points | null = null
  private material: ShaderMaterial | null = null
  private reduced = 0
  private targetPointer = { x: 0, y: 0 }
  private smoothPointer = { x: 0, y: 0 }

  init(quality: QualitySettings): void {
    this.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: [0, 0] },
        uReducedMotion: { value: this.reduced },
        uEnergy: { value: 0.28 },
        uShellColor: { value: new Color(0x8a8f86) },
        uCoreColor: { value: new Color(0x1f7a5c) },
        uRimColor: { value: new Color(0x3fd0c8) },
      },
    })

    const geometry = new IcosahedronGeometry(1.15, this.detailToOrder(quality.seedDetail))
    this.seed = new Mesh(geometry, this.material)
    this.group.add(this.seed)

    this.particles = this.buildParticles(quality.particleCount)
    this.group.add(this.particles)

    this.scene.add(this.group)
  }

  private detailToOrder(detail: number): number {
    if (detail >= 128) return 6
    if (detail >= 96) return 5
    return 4
  }

  private buildParticles(count: number): Points {
    const rng = createSeededRandom(2146)
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 2.4 + rng() * 3.2
      const theta = rng() * Math.PI * 2
      const phi = Math.acos(rng() * 2 - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = (rng() * 2 - 1) * 3.6
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.6
    }
    const geo = new BufferGeometry()
    geo.setAttribute("position", new BufferAttribute(positions, 3))
    const mat = new PointsMaterial({
      color: new Color(0x9fb3a8),
      size: 0.012,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: AdditiveBlending,
    })
    return new Points(geo, mat)
  }

  update(time: number, delta: number, pointer: PointerState): void {
    if (!this.material || !this.seed) return
    this.targetPointer.x = pointer.active ? pointer.x : 0
    this.targetPointer.y = pointer.active ? pointer.y : 0
    const factor = this.reduced > 0.5 ? 0 : 1
    this.smoothPointer.x = damp(this.smoothPointer.x, this.targetPointer.x * factor, 3, delta)
    this.smoothPointer.y = damp(this.smoothPointer.y, this.targetPointer.y * factor, 3, delta)

    const u = this.material.uniforms
    u.uTime!.value = time
    u.uPointer!.value = [this.smoothPointer.x, this.smoothPointer.y]

    const spin = this.reduced > 0.5 ? 0.02 : 0.08
    this.group.rotation.y += delta * spin
    this.group.rotation.x = this.smoothPointer.y * 0.12
    this.group.rotation.z = this.smoothPointer.x * 0.05
    if (this.particles) this.particles.rotation.y -= delta * spin * 0.3
  }

  setReducedMotion(reduced: boolean): void {
    this.reduced = reduced ? 1 : 0
    if (this.material) this.material.uniforms.uReducedMotion!.value = this.reduced
  }

  setQuality(quality: QualitySettings): void {
    if (this.seed) {
      this.seed.geometry.dispose()
      this.seed.geometry = new IcosahedronGeometry(1.15, this.detailToOrder(quality.seedDetail))
    }
    if (this.particles) {
      this.group.remove(this.particles)
      this.particles.geometry.dispose()
      ;(this.particles.material as PointsMaterial).dispose()
      this.particles = this.buildParticles(quality.particleCount)
      this.group.add(this.particles)
    }
  }

  dispose(): void {
    this.seed?.geometry.dispose()
    this.material?.dispose()
    this.particles?.geometry.dispose()
    ;(this.particles?.material as PointsMaterial | undefined)?.dispose()
    this.scene.remove(this.group)
  }
}

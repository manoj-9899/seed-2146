import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  Vector2,
  ColorManagement,
} from "three"

ColorManagement.enabled = true

export class Renderer {
  readonly canvas: HTMLCanvasElement
  readonly renderer: WebGLRenderer
  readonly camera: PerspectiveCamera
  readonly size = new Vector2(1, 1)
  private dpr = 1

  constructor(mount: HTMLElement, dpr: number) {
    this.dpr = dpr
    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    })
    this.canvas = this.renderer.domElement
    this.canvas.classList.add("stage__canvas")
    this.renderer.setClearColor(0x050605, 1)
    mount.appendChild(this.canvas)

    this.camera = new PerspectiveCamera(38, 1, 0.1, 100)
    this.camera.position.set(0, 0, 5)
  }

  setDpr(dpr: number): void {
    this.dpr = dpr
    this.resize(this.size.x, this.size.y)
  }

  resize(width: number, height: number): void {
    this.size.set(width, height)
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }

  render(scene: Scene): void {
    this.renderer.render(scene, this.camera)
  }

  destroy(): void {
    this.renderer.dispose()
    this.canvas.remove()
  }
}

import "./styles/reset.css"
import "./styles/tokens.css"
import "./styles/base.css"
import "./styles/layout.css"
import "./styles/interface.css"
import "./styles/responsive.css"
import "./styles/accessibility.css"

import { detectCapabilities } from "./core/PerformanceManager"
import { Experience } from "./app/Experience"
import { renderWebGLFallback } from "./ui/WebGLFallback"

const root = document.getElementById("app")
if (!root) throw new Error("Missing #app root element")

const cap = detectCapabilities()

if (cap.reducedMotion) {
  document.documentElement.setAttribute("data-reduced-motion", "")
}

if (!cap.webgl) {
  renderWebGLFallback(root)
} else {
  const experience = new Experience(root, cap)
  experience.start()
  window.addEventListener("pagehide", () => experience.destroy(), { once: true })
}

import type { Capabilities, QualityMode, QualitySettings } from "../types"

export function detectCapabilities(): Capabilities {
  let webgl = false
  try {
    const canvas = document.createElement("canvas")
    webgl = !!(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    )
  } catch {
    webgl = false
  }

  const touch =
    "ontouchstart" in window || navigator.maxTouchPoints > 0
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches

  const nav = navigator as Navigator & { deviceMemory?: number }
  const deviceMemory = nav.deviceMemory ?? 4
  const cores = navigator.hardwareConcurrency ?? 4
  const maxDpr = Math.min(window.devicePixelRatio || 1, touch ? 2 : 2.5)

  return { webgl, touch, reducedMotion, deviceMemory, cores, maxDpr }
}

export function autoQuality(cap: Capabilities): QualityMode {
  const score =
    (cap.cores >= 8 ? 2 : cap.cores >= 4 ? 1 : 0) +
    (cap.deviceMemory >= 8 ? 2 : cap.deviceMemory >= 4 ? 1 : 0) +
    (cap.touch ? 0 : 1)
  if (score >= 4) return "high"
  if (score >= 2) return "balanced"
  return "lite"
}

export function qualitySettings(
  mode: QualityMode,
  cap: Capabilities,
): QualitySettings {
  switch (mode) {
    case "high":
      return {
        dpr: Math.min(cap.maxDpr, 2.5),
        particleCount: cap.touch ? 260 : 520,
        seedDetail: 128,
        grain: true,
      }
    case "balanced":
      return {
        dpr: Math.min(cap.maxDpr, 1.75),
        particleCount: cap.touch ? 160 : 320,
        seedDetail: 96,
        grain: true,
      }
    case "lite":
      return {
        dpr: Math.min(cap.maxDpr, 1.25),
        particleCount: cap.touch ? 80 : 160,
        seedDetail: 64,
        grain: false,
      }
  }
}

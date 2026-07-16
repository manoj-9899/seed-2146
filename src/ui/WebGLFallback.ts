import { SPECIMEN } from "../data/content"

export function renderWebGLFallback(root: HTMLElement): void {
  root.innerHTML = ""
  const section = document.createElement("section")
  section.className = "fallback"
  section.setAttribute("aria-label", "Dormant specimen archive, static view")

  section.innerHTML = `
    <div class="frame" aria-hidden="true">
      <span class="frame__corner frame__corner--tl"></span>
      <span class="frame__corner frame__corner--tr"></span>
      <span class="frame__corner frame__corner--bl"></span>
      <span class="frame__corner frame__corner--br"></span>
    </div>
    <div class="fallback__visual" role="img" aria-label="Dormant seed specimen silhouette">
      <svg viewBox="0 0 200 240" width="180" height="216" focusable="false">
        <defs>
          <radialGradient id="core" cx="50%" cy="46%" r="55%">
            <stop offset="0%" stop-color="#1f7a5c" stop-opacity="0.55" />
            <stop offset="60%" stop-color="#0c1512" stop-opacity="0.9" />
            <stop offset="100%" stop-color="#050605" />
          </radialGradient>
        </defs>
        <path
          d="M100 14 C142 34 168 96 156 156 C148 200 122 226 100 226 C78 226 50 198 44 154 C36 96 60 32 100 14 Z"
          fill="url(#core)" stroke="#5c635a" stroke-width="0.75" />
        <path d="M100 40 C112 92 112 150 100 210" fill="none" stroke="#3fd0c8"
          stroke-opacity="0.18" stroke-width="0.75" />
      </svg>
    </div>
    <div class="fallback__meta">
      <p class="mono">${SPECIMEN.seed}</p>
      <p class="mono dim">${SPECIMEN.id}</p>
      <p class="mono dim">${SPECIMEN.status}</p>
      <p class="fallback__note">WebGL is unavailable. Showing a static archival record.</p>
    </div>
  `
  root.appendChild(section)
}

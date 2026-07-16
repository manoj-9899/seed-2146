import type { ChapterConfig } from "../types"

export const CHAPTERS: readonly ChapterConfig[] = [
  { id: "prologue", index: 0, title: "Prologue", label: "00 // PROLOGUE", active: true },
  { id: "awakening", index: 1, title: "Awakening", label: "01 // AWAKENING", active: false },
  { id: "archive", index: 2, title: "Archive", label: "02 // ARCHIVE", active: false },
  { id: "anatomy", index: 3, title: "Anatomy", label: "03 // ANATOMY", active: false },
  { id: "cultivation", index: 4, title: "Cultivation", label: "04 // CULTIVATION", active: false },
  { id: "growth", index: 5, title: "Growth", label: "05 // GROWTH", active: false },
  { id: "living-vault", index: 6, title: "Living Vault", label: "06 // LIVING VAULT", active: false },
  { id: "epilogue", index: 7, title: "Epilogue", label: "07 // EPILOGUE", active: false },
]

export const getChapter = (id: ChapterConfig["id"]): ChapterConfig => {
  const found = CHAPTERS.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown chapter: ${id}`)
  return found
}

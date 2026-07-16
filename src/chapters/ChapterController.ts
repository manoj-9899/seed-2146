import type { ChapterId } from "../types"
import type { EventBus } from "../app/EventBus"
import { CHAPTERS, getChapter } from "./chapterConfig"

export class ChapterController {
  private current: ChapterId = "prologue"

  constructor(private bus: EventBus) {}

  get(): ChapterId {
    return this.current
  }

  goto(id: ChapterId): void {
    const chapter = getChapter(id)
    if (!chapter.active) return
    if (this.current === id) return
    this.current = id
    this.bus.emit("chapter:change", id)
  }

  list() {
    return CHAPTERS
  }
}

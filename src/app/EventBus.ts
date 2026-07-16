import type { AppEventMap } from "../types"

type Handler<K extends keyof AppEventMap> = (payload: AppEventMap[K]) => void

export class EventBus {
  private handlers = new Map<keyof AppEventMap, Set<Handler<never>>>()

  on<K extends keyof AppEventMap>(type: K, handler: Handler<K>): () => void {
    let set = this.handlers.get(type)
    if (!set) {
      set = new Set()
      this.handlers.set(type, set)
    }
    set.add(handler as Handler<never>)
    return () => this.off(type, handler)
  }

  off<K extends keyof AppEventMap>(type: K, handler: Handler<K>): void {
    this.handlers.get(type)?.delete(handler as Handler<never>)
  }

  emit<K extends keyof AppEventMap>(type: K, payload: AppEventMap[K]): void {
    const set = this.handlers.get(type)
    if (!set) return
    for (const handler of set) (handler as Handler<K>)(payload)
  }

  clear(): void {
    this.handlers.clear()
  }
}

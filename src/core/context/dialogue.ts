import type { DialogueView } from '../types'
import type { Ctx, Queued, Scene } from './types'

/** Looks a scene up and builds it for the state as it is now. */
export function buildScene(c: Ctx, id: string, arg: string): Scene {
  const scene = c.book.scenes[id]
  if (!scene) throw new Error(`No scene ${id}`)
  return scene(c, arg)
}

function show(c: Ctx, scene: Scene) {
  const view: DialogueView = {
    speaker: scene.speaker,
    pages: scene.pages,
    page: 0,
    choices: scene.choices.map(q => ({
      label: q.label,
      ...(q.hint ? { hint: q.hint } : {}),
      ...(q.disabled ? { disabled: true } : {}),
    })),
    incident: scene.incident,
  }
  c.s.dialogue = view
  c.s.phase = 'dialogue'
  c.s.pastime = undefined
}

export const later = (c: Ctx, item: Queued) => {
  c.y.queue = [...c.y.queue, item]
}

/** Open a scene now, or after the current one. */
export function open(c: Ctx, id: string, arg = '') {
  if (c.s.result) return
  if (c.s.dialogue) return later(c, { scene: { id, arg } })
  c.y.scene = { id, arg }
  show(c, buildScene(c, id, arg))
}

/** Plain text with nothing to choose. */
export function say(c: Ctx, speaker: string | undefined, ...pages: string[]) {
  if (c.s.result) return
  if (c.s.dialogue) return later(c, { text: { speaker, pages } })
  c.y.scene = undefined
  show(c, { speaker, pages, choices: [] })
}

/** Plain text that nobody in particular says. */
export const narrate = (c: Ctx, ...pages: string[]) =>
  say(c, undefined, ...pages)

export function closeDialogue(c: Ctx) {
  c.s.dialogue = undefined
  c.s.phase = 'explore'
  c.y.scene = undefined
}

export function openNext(c: Ctx) {
  while (!c.s.dialogue && c.y.queue.length > 0 && !c.s.result) {
    const [first, ...rest] = c.y.queue
    c.y.queue = rest
    if (first!.scene) open(c, first!.scene.id, first!.scene.arg)
    else if (first!.text) say(c, first!.text.speaker, ...first!.text.pages)
  }
}

import type { Action, GameState } from '@/core'

/** Handles for the end-to-end tests. Only set when NEXT_PUBLIC_E2E is 1. */
export interface TestHook {
  status: () => string
  state: () => GameState | undefined
  actions: () => readonly Action[]
  act: (...actions: Action[]) => void
  view?: () => {
    /** The number of the deck that is drawn. */
    deck?: number
    player: { x: number; y: number }
    camera: { x: number; y: number }
    moving: boolean
    /** Whether the player is drawn as a swimmer. */
    swimming: boolean
    /** Whether the player is drawn as a zombie. */
    green: boolean
    /** Zombies in the rooms that can be seen. */
    zombies: number
    dark: number
    arrow: boolean
    /** The picture that covers the ship while an incident is told. */
    scene?: string
    /** Rooms that are still covered. */
    unknown: number
    /** Things and people that cannot be seen in them. */
    hidden: number
    /** Padlocks on the doors. */
    locks: number
    /** Signs on what is out of order, where the player can see them. */
    signs: number
    /** Marks that stay over people's heads, such as a question mark. */
    marks: number
    tint: number
    fps: number
    webgl: boolean
  }
}

declare global {
  var __game: TestHook | undefined
}

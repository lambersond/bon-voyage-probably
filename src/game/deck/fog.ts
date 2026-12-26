import { TILE } from '../atlas'
import { approach } from './approach'
import { LAYER } from './constants'
import type { Cover } from './types'
import type { Room } from '@/core'
import type Phaser from 'phaser'

const LIFTS_IN_MS = 350

/** Lies over every room indoors until the player has seen it. */
export class Fog {
  #covers: Cover[]

  constructor(
    scene: Phaser.Scene,
    rooms: readonly Room[],
    visited: ReadonlySet<string>,
  ) {
    this.#covers = rooms
      .filter(({ kind }) => kind !== 'outerDeck' && kind !== 'pool')
      .filter(({ id }) => !visited.has(id))
      .map(({ id, x, y, w, h }) => ({
        roomId: id,
        sheet: scene.add
          .tileSprite(x * TILE, y * TILE, w * TILE, h * TILE, 'fog')
          .setOrigin(0)
          .setDepth(LAYER.fog),
      }))
  }

  destroy() {
    for (const { sheet } of this.#covers) sheet.destroy()
  }

  /** How many rooms are still unknown. */
  get size() {
    return this.#covers.length
  }

  /** How much there is to see of what is in a room, from 0 to 1. */
  clarity(roomId: string) {
    const cover = this.#covers.find(c => c.roomId === roomId)
    return cover ? 1 - cover.sheet.alpha : 1
  }

  /** Lifts it off the rooms that have been seen by now. */
  update(visited: ReadonlySet<string>, delta: number, isCalm: boolean) {
    for (const { roomId, sheet } of this.#covers) {
      if (!visited.has(roomId)) continue
      sheet.setAlpha(approach(sheet.alpha, 0, isCalm ? 1 : delta / LIFTS_IN_MS))
      if (sheet.alpha === 0) sheet.destroy()
    }
    this.#covers = this.#covers.filter(({ sheet }) => sheet.active)
  }
}

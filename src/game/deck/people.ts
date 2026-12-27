import {
  CHAR_H,
  CHAR_OFFSET,
  CHAR_W,
  charFrame,
  DIRS,
  SHEETS,
  TILE,
  WALK_CYCLE,
  type WalkFrame,
} from '../atlas'
import { STEP_MS } from '../walker/constants'
import { NECK_DEEP, SINK } from './constants'
import { depthAt } from './depth'
import { WHITE } from './light'
import {
  deckAt,
  isOpenAir,
  isWater,
  isZombie,
  roomAt,
  STEP,
  type Ship,
} from '@/core'
import type { NpcSprite, Point, Surroundings } from './types'
import type Phaser from 'phaser'

/** Those who are up and about are in no hurry. */
const SHUFFLE_MS = STEP_MS * 1.5
/** Whoever turns flickers between what they were and what they are now. */
const TURNS_IN_MS = 1200
const FLICKER_MS = 200

const placeOf = ({ x, y }: Point): Point => ({
  x: x * TILE + CHAR_OFFSET.dx,
  y: y * TILE + CHAR_OFFSET.dy,
})

/** Which way a step leads. No way, where more than a step has gone by. */
const headingOf = (from: Point, to: Point) =>
  DIRS.find(dir => {
    const [dx, dy] = STEP[dir]
    return from.x + dx === to.x && from.y + dy === to.y
  })

/** Where somebody is who has this much of the way left. */
const between = (start: number, end: number, left: number) =>
  end + (start - end) * left

/** Where somebody is on the way to their tile, in pixels. */
const positionOf = ({ npc, from, walkLeft }: NpcSprite): Point => {
  const to = placeOf(npc)
  const left = walkLeft / SHUFFLE_MS
  return {
    x: Math.round(between(from.x, to.x, left)),
    y: Math.round(between(from.y, to.y, left)),
  }
}

/** How much there is to see of somebody on a tile. A doorway is in no room. */
const clarityAt = ({ ship, fog }: Surroundings, { x, y }: Point) => {
  const room = roomAt(ship, x, y)
  return room ? fog.clarity(room.id) : 1
}

/** Everyone aboard but the player. */
export class People {
  readonly sprites: NpcSprite[]

  constructor(scene: Phaser.Scene, { npcs }: Ship) {
    this.sprites = npcs.map((npc): NpcSprite => ({
      // Whoever leans in as a voyage goes on is said to have just done so.
      npc: npc.undead === 'leaning' ? { ...npc, undead: 'roaming' } : npc,
      image: scene.add.image(0, 0, SHEETS.characters.key).setOrigin(0),
      facing: npc.facing,
      heading: npc.facing,
      cameFrom: npc,
      from: placeOf(npc),
      walkLeft: 0,
      turnLeft: 0,
    }))
  }

  byId(id: string) {
    return this.sprites.find(({ npc }) => npc.id === id)
  }

  /**
   * Takes in where everybody is by now and what has become of them. Returns
   * those who have just leaned in to the player.
   */
  follow({ npcs }: Ship) {
    const leaning: NpcSprite[] = []
    for (const [i, sprite] of this.sprites.entries()) {
      const { npc: old } = sprite
      const npc = npcs[i]!
      if (npc === old) continue
      const here = positionOf(sprite)
      sprite.npc = npc
      // Whoever is spoken to goes on looking at the player.
      if (npc.facing !== old.facing) sprite.facing = npc.facing
      if (isZombie(npc) !== isZombie(old)) sprite.turnLeft = TURNS_IN_MS
      if (npc.undead === 'leaning') leaning.push(sprite)
      if (npc.x === old.x && npc.y === old.y) continue
      const heading = headingOf(old, npc)
      const start = placeOf(old)
      const isBehind = Math.hypot(here.x - start.x, here.y - start.y) > TILE
      sprite.facing = npc.facing
      sprite.heading = heading ?? npc.facing
      sprite.cameFrom = old
      sprite.from = isBehind ? start : here
      sprite.walkLeft = heading ? SHUFFLE_MS : 0
    }
    return leaning
  }

  update(around: Surroundings, delta: number) {
    const { ship, deck, tint, isCalm } = around
    for (const sprite of this.sprites) {
      sprite.walkLeft = Math.max(0, sprite.walkLeft - delta)
      sprite.turnLeft = isCalm ? 0 : Math.max(0, sprite.turnLeft - delta)
      const { npc, image, cameFrom } = sprite
      const left = sprite.walkLeft / SHUFFLE_MS
      const { x, y } = positionOf(sprite)
      const [before, now] = [
        clarityAt(around, cameFrom),
        clarityAt(around, npc),
      ]
      const nearest = left < 0.5 ? npc : cameFrom
      const isSwimming = isWater(ship, nearest.x, nearest.y)
      image
        .setTexture(sheetOf(sprite), frameOf(sprite))
        .setCrop(0, 0, CHAR_W, isSwimming ? NECK_DEEP : CHAR_H)
        .setPosition(x, isSwimming ? y + SINK : y)
        .setDepth(depthAt(y - CHAR_OFFSET.dy + TILE, true))
        .setAlpha(between(before, now, left))
        .setTint(isOpenAir(ship, npc.x, npc.y) ? tint : WHITE)
        .setVisible(deckAt(ship, npc) === deck)
    }
  }
}

const sheetOf = ({ npc, turnLeft }: NpcSprite) => {
  const isAsBefore = Math.floor(turnLeft / FLICKER_MS) % 2 === 1
  return isZombie(npc) === isAsBefore
    ? SHEETS.characters.key
    : SHEETS.zombies.key
}

const frameOf = ({ npc, facing, heading, walkLeft }: NpcSprite) => {
  if (walkLeft === 0) return charFrame(npc.sprite, facing)
  const phase = Math.floor((walkLeft / SHUFFLE_MS) * WALK_CYCLE.length)
  const step: WalkFrame = WALK_CYCLE[phase] ?? 0
  return charFrame(npc.sprite, heading, step)
}

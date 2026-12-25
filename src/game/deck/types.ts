import type { Picture } from '../atlas'
import type { GameSession } from '../session'
import type { Walker } from '../walker'
import type { Dir, Npc } from '@/core'
import type Phaser from 'phaser'

export interface Point {
  x: number
  y: number
}

export interface Fit {
  /** Device pixels per game pixel. Whole, except on very fine screens. */
  k: number
  /** CSS scale for the 240x160 canvas. */
  scale: number
  /** Offset from the box's corner, in CSS pixels, that lands on the grid. */
  left: number
  top: number
  /** Size on the page, in CSS pixels. */
  width: number
  height: number
}

export interface DeckOptions {
  session: GameSession
  walker: Walker
  reducedMotion: () => boolean
  /** Whether the talk box covers the lower half of the picture right now. */
  covered: () => boolean
  /** The id of the goal that the player picked, to be led to it. */
  picked: () => string | undefined
  onReady: () => void
  onError: () => void
}

export interface ArrowPose extends Point {
  texture: 'straight' | 'slanted'
  /** In degrees. */
  angle: number
}

/** How to draw the player while they rest on something. */
export interface Pose extends Point {
  facing: Dir
  /** Rows of the picture that show, from the hat down. */
  rows: number
  /** The bottom of the tile it is on, in pixels. */
  footY: number
}

/** A picture shown over the ship while an incident is told. */
export interface ScenePicture extends Picture, Point {
  alt: string
  /** Drawn at noon, so it takes the color of the hour like the open deck. */
  isDaylit?: boolean
  /** Gone on the last page, when someone behind it starts to talk. */
  makesWay?: boolean
}

/** What lies over a room that nobody has seen yet. */
export interface Cover {
  roomId: string
  sheet: Phaser.GameObjects.TileSprite
}

export interface PropSprite {
  roomId: string
  image: Phaser.GameObjects.Image
  frame: number
  frames: number
  outside: boolean
}

export interface NpcSprite {
  npc: Npc
  roomId: string
  image: Phaser.GameObjects.Image
  outside: boolean
}

export interface Bubble {
  image: Phaser.GameObjects.Image
  /** Whose head it hangs over. */
  over: Phaser.GameObjects.Image
  /** Milliseconds until it goes. */
  left: number
}

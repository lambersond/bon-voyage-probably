import type { GameSession } from '../session'
import type { Walker } from '../walker'
import type { Npc } from '@/core'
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
  onReady: () => void
  onError: () => void
}

export interface ArrowPose extends Point {
  texture: 'straight' | 'slanted'
  /** In degrees. */
  angle: number
}

export interface PropSprite {
  image: Phaser.GameObjects.Image
  frame: number
  frames: number
  outside: boolean
}

export interface NpcSprite {
  npc: Npc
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

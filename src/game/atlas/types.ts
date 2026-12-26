import type { PALETTE } from './palette'
import type { PropKind, TileKind } from '@/core/types'

export type Color = keyof typeof PALETTE

export interface Sheet {
  key: string
  url: string
  frameWidth: number
  frameHeight: number
  columns: number
  count: number
}

export interface Picture {
  key: string
  url: string
  width: number
  height: number
}

export type FaceStyle = 'outside' | 'plain' | 'papered' | 'tiled' | 'crew'

/** What a wall top meets on its left or right. */
export type CapSide = 'open' | 'face' | 'cap'

/** Reads the map. Return undefined outside it: that is drawn as open sea. */
export type TileAt = (x: number, y: number) => TileKind | undefined

/** Asks whether the neighbor at this distance joins. */
export type Joins = (dx: number, dy: number) => boolean

export interface TileOptions {
  /** Doors only: draw it standing open, e.g. while someone is in it. */
  open?: boolean
}

/** How a prop picks its picture. `joins` props connect to equal neighbors. */
export interface PropSpec {
  joins: 0 | 2 | 4
  variants: number
  anim: number
  /** Lies flat on the floor: draw under characters whatever their y. */
  flat?: boolean
}

export type PropSpecs = Record<PropKind, PropSpec>

export interface PropOptions {
  /** JOIN bits (N, E, S, W) for neighbors of the same kind. */
  join?: number
  variant?: number
  anim?: number
}

export interface PropFrame {
  frame: number
  /** Add to the base tile's top-left pixel to place the frame's top-left. */
  dx: number
  dy: number
  flat: boolean
}

/** 0 stands still, 1 and 2 are the two steps. */
export type WalkFrame = 0 | 1 | 2

export type IconName =
  | 'health'
  | 'hydration'
  | 'money'
  | 'suspicion'
  | 'outbreak'
  | 'clock'
  | 'list'
  | 'bag'
  | 'stairs'

export type EmoteName = 'alert' | 'question' | 'music' | 'sick' | 'star'

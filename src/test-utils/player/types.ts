import type { Dir } from '@/core'

export interface Spot {
  x: number
  y: number
}

/** The start of a shortest path. No direction means already there. */
export interface Way {
  dir?: Dir
  steps: number
}

/** Whether a tile is where the player wants to be. */
export type TileTest = (x: number, y: number) => boolean

/** Picks a choice by its number, from all labels and those not disabled. */
export type Picker = (labels: string[], open: number[]) => number

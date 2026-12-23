import { isWalkable, STEP, type Dir } from '@/core'
import type { GameSession } from '../session'

/** One pixel per frame at 60 Hz, so walking stays perfectly even. */
export const STEP_MS = (1000 / 60) * 16
const BRISK_STEP_MS = STEP_MS / 2
/** Holding a new direction this long turns a turn into a walk. */
export const TURN_MS = 90
const BUMP_MS = 180
const MAX_TAPS = 2
/** Pressing on after the end of a talk must not start it again. */
export const AFTER_TALK_MS = 500

/**
 * Turns held keys and taps into steps. A step is played first and handed to
 * the game when the player arrives, so whatever it sets off waits for that.
 */
export class Walker {
  /** Normal walking speed. Holding `hurry` gives the other one. */
  #brisk = false
  #hurry = false
  /** Steps taken, for picking the walking frame. */
  steps = 0
  #session: GameSession
  #held: Dir[] = []
  #taps: Dir[] = []
  #use = false
  #wait = false
  #dir: Dir | undefined
  #elapsed = 0
  #chained = false
  #pauseLeft = 0
  #useBlockedFor = 0

  constructor(session: GameSession) {
    this.#session = session
  }

  press(dir: Dir) {
    this.#held = [...this.#held.filter(d => d !== dir), dir]
    this.#taps = [...this.#taps, dir].slice(-MAX_TAPS)
  }

  release(dir: Dir) {
    this.#held = this.#held.filter(d => d !== dir)
  }

  setBrisk(brisk: boolean) {
    this.#brisk = brisk
  }

  setHurry(hurry: boolean) {
    this.#hurry = hurry
  }

  use() {
    this.#use = true
  }

  wait() {
    this.#wait = true
  }

  /** Forget all input. A step already under way still finishes. */
  clear() {
    this.#held = []
    this.#taps = []
    this.#use = false
    this.#wait = false
    this.#hurry = false
  }

  get moving() {
    return this.#dir !== undefined
  }

  /** Which way to draw the player. */
  get facing(): Dir {
    return this.#dir ?? this.#session.getState().player.facing
  }

  /** How far into the current step, from 0 to 1. */
  get progress() {
    return this.#dir ? Math.min(1, this.#elapsed / this.#stepMs) : 0
  }

  get #stepMs() {
    return this.#brisk === this.#hurry ? STEP_MS : BRISK_STEP_MS
  }

  update(ms: number) {
    this.#useBlockedFor -= ms
    if (this.#dir) {
      this.#elapsed += ms
      if (this.#elapsed < this.#stepMs) return
      const dir = this.#dir
      const extra = Math.min(this.#elapsed - this.#stepMs, this.#stepMs / 2)
      this.#dir = undefined
      this.steps++
      this.#session.dispatch({ t: 'move', dir })
      this.#chained = true
      this.#next(0)
      // Carry the leftover time over, or long walks would stutter.
      if (this.#dir) this.#elapsed = extra
      return
    }
    this.#next(ms)
  }

  #next(ms: number) {
    const state = this.#session.getState()
    if (state.phase !== 'explore') {
      this.clear()
      this.#chained = false
      this.#useBlockedFor = AFTER_TALK_MS
      return
    }
    if (this.#use) {
      this.#use = false
      if (this.#useBlockedFor <= 0) {
        this.#chained = false
        this.#session.dispatch({ t: 'interact' })
        return
      }
      // Whoever keeps pressing has not seen that the talk is over.
      this.#useBlockedFor = AFTER_TALK_MS
    }
    if (this.#wait) {
      this.#wait = false
      this.#chained = false
      this.#session.dispatch({ t: 'wait' })
      return
    }

    const tap = this.#taps.shift()
    const dir = tap ?? this.#held.at(-1)
    if (!dir) {
      this.#chained = false
      return
    }
    // Whoever walks on means the next press.
    this.#useBlockedFor = 0
    const { player } = state
    if (dir !== player.facing && !this.#chained) {
      this.#session.dispatch({ t: 'face', dir })
      this.#pauseLeft = TURN_MS
      return
    }
    if (tap) this.#pauseLeft = 0
    if (this.#pauseLeft > 0) {
      this.#pauseLeft -= ms
      return
    }
    const [dx, dy] = STEP[dir]
    if (isWalkable(state, player.x + dx, player.y + dy)) {
      this.#dir = dir
      this.#elapsed = 0
      return
    }
    this.#session.dispatch({ t: 'move', dir })
    this.#chained = false
    this.#pauseLeft = BUMP_MS
  }
}

import { STEP_MS } from './constants'
import {
  canStep,
  isRopedOff,
  isSqueeze,
  isWater,
  stairsAhead,
  stepFrom,
  type Action,
  type Dir,
  type GameState,
} from '@/core'
import type { GameSession } from '../session'
import type { Step } from './types'

const BRISK_STEP_MS = STEP_MS / 2
/** How much longer a stroke, a step over an edge or past a zombie takes. */
const STROKE = 2
/** Holding a new direction this long turns a turn into a walk. */
export const TURN_MS = 90
/** A key has to be held this long at the rim of the pool, or at stairs. */
export const RIM_MS = 350
const BUMP_MS = 180
const MAX_TAPS = 2
/** Pressing on after the end of a talk must not start it again. */
export const AFTER_TALK_MS = 500
/** But whoever is still pressing after this long means it. */
export const INSISTING_MS = 2500

const isAtStairs = ({ ship, player }: GameState, dir: Dir) =>
  stairsAhead(ship, player, dir) !== undefined

/** Whether a step leads to another deck, and not only up to a rope. */
const isClimb = (state: GameState, dir: Dir) => {
  const stairs = stairsAhead(state.ship, state.player, dir)
  return stairs !== undefined && !isRopedOff(state, stairs)
}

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
  #rest = false
  /** The step under way. A new speed waits for the next one. */
  #step: Step | undefined
  #elapsed = 0
  #chained = false
  #pauseLeft = 0
  /** When there was last a talk, and from when on "use" counts again. */
  #talkedAt = 0
  #useFrom = 0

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

  /** Lets a minute go by for someone at rest, after any step under way. */
  rest() {
    this.#rest = true
  }

  /** Forget all input. A step already under way still finishes. */
  clear() {
    this.#held = []
    this.#taps = []
    this.#use = false
    this.#wait = false
    this.#rest = false
    this.#hurry = false
  }

  get moving() {
    return this.#step !== undefined
  }

  /** Whether the step under way leads to another deck. */
  get climbing() {
    return this.#step?.isClimb === true
  }

  /** Which way to draw the player. */
  get facing(): Dir {
    return this.#step?.dir ?? this.#session.getState().player.facing
  }

  /** How far into the current step, from 0 to 1. */
  get progress() {
    return this.#step ? Math.min(1, this.#elapsed / this.#step.ms) : 0
  }

  update(ms: number) {
    if (this.#step) {
      const step = this.#step
      this.#elapsed += ms
      if (this.#elapsed < step.ms) return
      const extra = Math.min(this.#elapsed - step.ms, step.ms / 2)
      this.#step = undefined
      this.steps++
      this.#session.dispatch(step.action)
      this.#chained = true
      // A key that is still down would lead straight back.
      if (step.isClimb) this.clear()
      this.#next(0)
      // Carry the leftover time over, or long walks would stutter.
      if (this.#step) this.#elapsed = extra
      return
    }
    this.#next(ms)
  }

  #setOff(dir: Dir, action: Action, slower: number) {
    const ms = this.#brisk === this.#hurry ? STEP_MS : BRISK_STEP_MS
    const state = this.#session.getState()
    this.#step = { dir, action, ms: ms * slower, isClimb: isClimb(state, dir) }
    this.#elapsed = 0
  }

  /** Whether "use" is more than pressing on after a talk. */
  #isMeant() {
    // By the clock, because the time of the game runs late on a slow machine.
    const now = performance.now()
    if (now >= Math.min(this.#useFrom, this.#talkedAt + INSISTING_MS)) {
      return true
    }
    // Whoever keeps pressing has not seen that the talk is over.
    this.#useFrom = now + AFTER_TALK_MS
    return false
  }

  #next(ms: number) {
    if (this.#rest) {
      this.#rest = false
      // They may have got up just now. Then a wait would take five minutes.
      const isResting = this.#session.getState().pastime !== undefined
      if (isResting) this.#session.dispatch({ t: 'wait' })
    }
    const state = this.#session.getState()
    if (state.phase !== 'explore') {
      this.clear()
      this.#chained = false
      this.#talkedAt = performance.now()
      this.#useFrom = this.#talkedAt + AFTER_TALK_MS
      return
    }
    if (this.#use) {
      this.#use = false
      if (this.#isMeant()) {
        this.#chained = false
        const { facing } = state.player
        const isStep =
          isSqueeze(state) ||
          (isAtStairs(state, facing) && canStep(state, facing))
        if (isStep) {
          this.#setOff(facing, { t: 'interact' }, STROKE)
          return
        }
        this.#session.dispatch({ t: 'interact' })
        // A key that is still down would end a rest as soon as it begins.
        if (this.#session.getState().pastime?.stop) this.clear()
        return
      }
    }
    if (this.#wait) {
      this.#wait = false
      this.#chained = false
      this.#session.dispatch({ t: 'wait' })
      return
    }
    this.#walk(state, ms)
  }

  /** Turns, starts a step, or runs into something. */
  #walk(state: GameState, ms: number) {
    const tap = this.#taps.shift()
    const dir = tap ?? this.#held.at(-1)
    if (!dir) {
      this.#chained = false
      return
    }
    // Whoever walks on means the next press.
    this.#useFrom = 0
    const { player, ship } = state
    const { x, y } = stepFrom(ship, player, dir)
    const isOpen = canStep(state, dir)
    const isWet = isWater(ship, player.x, player.y)
    const isEdge =
      isOpen && (isAtStairs(state, dir) || isWater(ship, x, y) !== isWet)
    const isTurn = dir !== player.facing
    if (isEdge ? isTurn || this.#chained : isTurn && !this.#chained) {
      this.#session.dispatch({ t: 'face', dir })
      this.#chained = false
      this.#pauseLeft = isEdge ? RIM_MS : TURN_MS
      // One press too many on the way there is no reason to fall in.
      if (isEdge) this.#taps = []
      return
    }
    if (tap) this.#pauseLeft = 0
    if (this.#pauseLeft > 0) {
      this.#pauseLeft -= ms
      return
    }
    if (isOpen) {
      this.#setOff(dir, { t: 'move', dir }, isWet || isEdge ? STROKE : 1)
      return
    }
    this.#session.dispatch({ t: 'move', dir })
    this.#chained = false
    this.#pauseLeft = BUMP_MS
  }
}

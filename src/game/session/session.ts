import {
  createGame,
  decodeActions,
  encodeActions,
  roomAt,
  roomsBeside,
  RULES_VERSION,
  step,
  type Action,
  type Dir,
  type GameEvent,
  type GameState,
} from '@/core'
import type { SavedVoyage, VoyageEventListener, VoyageInfo } from './types'

/** Owns one voyage. The only place that changes game state. */
export class GameSession {
  readonly info: VoyageInfo
  #state: GameState
  #log: Action[] = []
  /** Which way the player faced before the turn at the end of the log. */
  #turnedFrom: Dir | undefined
  #visited = new Set<string>()
  #listeners = new Set<() => void>()
  #eventListeners = new Set<VoyageEventListener>()

  constructor(info: VoyageInfo) {
    this.info = info
    this.#state = createGame(info.seed)
    this.#look()
  }

  /** Replays a saved voyage. Undefined when it no longer fits the rules. */
  static restore(saved: SavedVoyage): GameSession | undefined {
    if (saved.rulesVersion !== RULES_VERSION) return
    try {
      const { runId, seed, mode, date, startedAt, outdated } = saved
      const info = { runId, seed, mode, date, startedAt, outdated }
      const session = new GameSession(info)
      for (const action of decodeActions(saved.log)) session.#apply(action)
      return session.#state.result ? undefined : session
    } catch {
      return
    }
  }

  getState = () => this.#state

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => {
      this.#listeners.delete(listener)
    }
  }

  /** Called for each event, after the state has changed. */
  onEvent(listener: VoyageEventListener) {
    this.#eventListeners.add(listener)
    return () => {
      this.#eventListeners.delete(listener)
    }
  }

  /** Ids of the rooms the player has been in, or has looked into. */
  get visited(): ReadonlySet<string> {
    return this.#visited
  }

  get actions(): readonly Action[] {
    return this.#log
  }

  /** Returns true when the action changed something. */
  dispatch(action: Action): boolean {
    const before = this.#state
    const events = this.#apply(action)
    const changed = this.#state !== before
    // Copies, because a listener may add or remove listeners.
    const listeners = changed ? [...this.#listeners] : []
    for (const listener of listeners) listener()
    for (const event of events) {
      const eventListeners = [...this.#eventListeners]
      for (const listener of eventListeners) listener(event, this.#state)
    }
    return changed
  }

  toSaved(): SavedVoyage {
    return {
      ...this.info,
      rulesVersion: RULES_VERSION,
      log: encodeActions(this.#log),
    }
  }

  #apply(action: Action): GameEvent[] {
    const next = step(this.#state, action)
    if (next.state !== this.#state) {
      this.#write(action)
      this.#state = next.state
      this.#look()
    }
    return next.events
  }

  /**
   * Logs an action that is about to change the state. Only the last of several
   * turns on the spot counts, or a fidgety player would fill up the log.
   */
  #write(action: Action) {
    if (action.t !== 'face') {
      this.#log.push(action)
      return
    }
    // A turn also gets the player up. That must not go when the turn does.
    if (this.#state.pastime) this.#log.push({ t: 'interact' })
    if (this.#log.at(-1)?.t === 'face') this.#log.pop()
    else this.#turnedFrom = this.#state.player.facing
    if (action.dir !== this.#turnedFrom) this.#log.push(action)
  }

  #look() {
    const { ship, player } = this.#state
    const { x, y } = player
    const room = roomAt(ship, x, y)
    // From a doorway the player sees what is on either side.
    const seen = room ? [room] : roomsBeside(ship, x, y)
    for (const { id } of seen) this.#visited.add(id)
  }
}

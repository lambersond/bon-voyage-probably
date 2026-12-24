import type { Action, GameState } from '@/core'

/* Playwright is not a dependency, so its types are not here either. */
export type Browser = any
export type Context = any
export type Page = any

export interface Visitor {
  context: Context
  page: Page
  /** Console errors and uncaught exceptions so far. */
  errors: string[]
}

/** The public name of a player, and the email address behind it. */
export interface Account {
  name: string
  email: string
}

export type Check = (what: string, passed: boolean, detail?: unknown) => void

export interface Tools {
  check: Check
  /** A new browser profile: no cookies and nothing stored. */
  visit: (options?: Record<string, unknown>) => Promise<Visitor>
}

export interface Scenario {
  name: string
  run: (tools: Tools) => Promise<void>
}

/** One click or tap, at a place on the page. */
export type Press = (x: number, y: number) => Promise<void>

/** One way to play: with keys, or with fingers. Each call is one press. */
export interface Driver {
  go: (dir: 'up' | 'down' | 'left' | 'right') => Promise<void>
  use: () => Promise<void>
  wait: () => Promise<void>
  /** Finish the line that is being typed, or go on to the next page. */
  confirm: () => Promise<void>
  choose: (index: number) => Promise<void>
}

export interface Plan {
  /** The state the browser was in when the plan was made. */
  from: GameState
  actions: Action[]
  /** Where the actions lead. */
  to: GameState
  earned: string[]
}

export interface Server {
  stop: () => Promise<void>
}

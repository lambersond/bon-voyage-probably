import { PACES } from '../constants'
import { createGame, step } from '../engine'
import { MAX_ACTIONS, MAX_LOG_BYTES } from './constants'
import type { Action, Dir, GameState, ReplayResult } from '../types'

/**
 * One character per action, then a count if it repeats: "r12u3iaA".
 * Turns use compass letters. Choices are A to J, and paces are K to N.
 */
const MOVES: Record<Dir, string> = { up: 'u', down: 'd', left: 'l', right: 'r' }

const TURNS: Record<Dir, string> = { up: 'n', down: 's', left: 'w', right: 'e' }

const MAX_CHOICE = 9

const CODES = new Map<string, Action>()
for (const dir of ['up', 'down', 'left', 'right'] as const) {
  CODES.set(MOVES[dir], { t: 'move', dir })
  CODES.set(TURNS[dir], { t: 'face', dir })
}
CODES.set('i', { t: 'interact' })
CODES.set('a', { t: 'advance' })
CODES.set('z', { t: 'wait' })
for (let i = 0; i <= MAX_CHOICE; i++) {
  CODES.set(String.fromCodePoint(65 + i), { t: 'choose', i })
}
for (const steps of PACES) CODES.set(paceCode(steps), { t: 'pace', steps })

function paceCode(steps: number): string {
  return String.fromCodePoint(74 + steps)
}

function codeOf(action: Action): string {
  switch (action.t) {
    case 'move': {
      return MOVES[action.dir]
    }
    case 'face': {
      return TURNS[action.dir]
    }
    case 'interact': {
      return 'i'
    }
    case 'advance': {
      return 'a'
    }
    case 'wait': {
      return 'z'
    }
    case 'choose': {
      if (
        Number.isInteger(action.i) &&
        action.i >= 0 &&
        action.i <= MAX_CHOICE
      ) {
        return String.fromCodePoint(65 + action.i)
      }
      break
    }
    case 'pace': {
      if (PACES.includes(action.steps)) return paceCode(action.steps)
    }
  }
  throw new Error('Action cannot be encoded')
}

export function encodeActions(actions: Action[]): string {
  let out = ''
  for (let i = 0; i < actions.length;) {
    const code = codeOf(actions[i]!)
    let n = 1
    while (i + n < actions.length && codeOf(actions[i + n]!) === code) n++
    out += n === 1 ? code : code + n
    i += n
  }
  return out
}

/** Accepts only what encodeActions writes, so each run has one spelling. */
export function decodeActions(log: string): Action[] {
  if (typeof log !== 'string') throw new Error('Log is not text')
  if (log.length > MAX_LOG_BYTES) throw new Error('Log is too long')
  const out: Action[] = []
  let before = ''
  for (let i = 0; i < log.length;) {
    const code = log[i++]!
    const action = CODES.get(code)
    if (!action) throw new Error('Log has an unknown action')
    if (code === before) throw new Error('Log is not in its short form')
    before = code
    const digits = digitsAt(log, i)
    i += digits.length
    const n = countOf(digits)
    if (out.length + n > MAX_ACTIONS) {
      throw new Error('Log has too many actions')
    }
    for (let k = 0; k < n; k++) out.push(action)
  }
  return out
}

function digitsAt(log: string, from: number): string {
  let to = from
  while (to < log.length && log[to]! >= '0' && log[to]! <= '9') {
    to++
    if (to - from > 5) throw new Error('Log has too many actions')
  }
  return log.slice(from, to)
}

/** How often an action repeats. Once is written without a number. */
function countOf(digits: string): number {
  if (digits === '') return 1
  const n = Number(digits)
  if (n < 2 || digits.startsWith('0')) {
    throw new Error('Log is not in its short form')
  }
  return n
}

/**
 * Plays a log from the start. An unfinished run is ok but has no result.
 * Anything after the end of the day is refused, and so is padding: actions
 * that do nothing are never logged.
 */
export function replay(seed: string, log: string): ReplayResult {
  const achievements: string[] = []
  try {
    if (typeof seed !== 'string' || !seed || seed.length > 200) {
      throw new Error('Bad seed')
    }
    const actions = decodeActions(log)
    let state: GameState = createGame(seed)
    for (const action of actions) {
      if (state.result) throw new Error('Actions after the end of the run')
      const next = step(state, action)
      if (next.state === state) throw new Error('An action did nothing')
      state = next.state
      for (const e of next.events) {
        if (e.t === 'achievement') achievements.push(e.id)
      }
    }
    return {
      ok: true,
      state,
      ...(state.result ? { result: state.result } : {}),
      achievements,
    }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Replay failed',
      achievements: [],
    }
  }
}

/** The shared voyage for a day given as "2026-12-23". */
export function dailySeed(isoDate: string): string {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(isoDate)?.[0]
  if (!day) throw new Error('Expected a date like 2026-12-23')
  return `daily-${day}`
}

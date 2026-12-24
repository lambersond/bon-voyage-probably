import { PACES } from '../constants'
import { buildScene, closeDialogue, sysOf, type Ctx } from '../context'
import { lookup, STEP } from '../grid'
import { minute, stride } from '../minute'
import { knock, talk, useProp, useTile } from '../places'
import { RULEBOOK } from '../rulebook'
import { settle, underfoot } from './after-action'
import { targetOf } from './target'
import type { Action, Dir, GameState, StepResult } from '../types'

const WAIT_MINUTES = 5

/** How long one wait takes. Shorter while there is something to watch. */
export const waitMinutes = ({ urgent, pastime }: GameState) =>
  urgent || pastime ? 1 : WAIT_MINUTES

/**
 * Plays one action. Never changes `state`. An action that does nothing
 * returns the very same state object, so callers can skip logging it.
 */
export function step(state: GameState, action: Action): StepResult {
  // Logs come from outside, so an action may be anything at all.
  if (state.result || !action) return unchanged(state)
  if (state.phase === 'dialogue') {
    if (action.t === 'advance') return turnPage(state)
    if (action.t === 'choose') return choose(state, action.i)
    return unchanged(state)
  }
  switch (action.t) {
    case 'face':
    case 'move': {
      return move(getUp(state), action)
    }
    case 'wait': {
      return wait(state)
    }
    case 'interact': {
      return state.pastime
        ? { state: getUp(state), events: [] }
        : interact(state)
    }
    case 'pace': {
      return setPace(state, action.steps)
    }
    default: {
      return unchanged(state)
    }
  }
}

const unchanged = (state: GameState): StepResult => ({ state, events: [] })

const getUp = (state: GameState): GameState =>
  state.pastime ? { ...state, pastime: undefined } : state

const isDir = (value: unknown): value is Dir =>
  value === 'up' || value === 'down' || value === 'left' || value === 'right'

/** A private copy of the state for one action to change. */
function draft(state: GameState): Ctx {
  const sys = sysOf(state)
  const y = { ...sys, flags: { ...sys.flags } }
  const s: GameState = { ...state, stats: { ...state.stats }, sys: y }
  return { s, y, ev: [], book: RULEBOOK }
}

const done = (c: Ctx): StepResult => ({ state: c.s, events: c.ev })

function turnPage(state: GameState): StepResult {
  const { dialogue } = state
  if (!dialogue) return unchanged(state)
  const c = draft(state)
  if (dialogue.page < dialogue.pages.length - 1) {
    c.s.dialogue = { ...dialogue, page: dialogue.page + 1 }
    return done(c)
  }
  if (dialogue.choices.length > 0) return unchanged(state)
  closeDialogue(c)
  settle(c)
  return done(c)
}

function choose(state: GameState, i: number): StepResult {
  const { dialogue } = state
  const { scene } = sysOf(state)
  if (!dialogue || !scene) return unchanged(state)
  if (dialogue.page < dialogue.pages.length - 1) return unchanged(state)
  if (!Number.isInteger(i) || i < 0 || i >= dialogue.choices.length) {
    return unchanged(state)
  }
  const c = draft(state)
  const choice = buildScene(c, scene.id, scene.arg).choices[i]
  if (!choice || choice.disabled) return unchanged(state)
  closeDialogue(c)
  choice.run(c)
  settle(c)
  return done(c)
}

function move(
  state: GameState,
  { t, dir }: Extract<Action, { dir: Dir }>,
): StepResult {
  if (!isDir(dir)) return unchanged(state)
  const { player, ship } = state
  const [dx, dy] = STEP[dir]
  const x = player.x + dx
  const y = player.y + dy
  if (t === 'face') return turn(state, dir, [])
  if (lookup(ship).walk[y * ship.width + x] !== 1) {
    return turn(state, dir, [{ t: 'bumped' }])
  }
  const c = draft(state)
  c.s.player = { x, y, facing: dir }
  c.ev.push({ t: 'moved' })
  stride(c)
  if (!c.s.result) underfoot(c)
  settle(c)
  return done(c)
}

function turn(
  state: GameState,
  dir: Dir,
  events: StepResult['events'],
): StepResult {
  const { player } = state
  if (player.facing === dir) return { state, events }
  return { state: { ...state, player: { ...player, facing: dir } }, events }
}

/** Waits a while, or until someone has something to say. */
function wait(state: GameState): StepResult {
  const c = draft(state)
  const { queue } = c.y
  const minutes = waitMinutes(state)
  for (let n = 0; n < minutes && c.y.queue === queue; n++) minute(c)
  settle(c)
  return done(c)
}

function interact(state: GameState): StepResult {
  const target = targetOf(state)
  if (!target) return unchanged(state)
  const c = draft(state)
  if (target.npc) talk(c, target.npc)
  else if (target.prop) useProp(c, target.prop)
  else if (target.door) knock(c, target.door)
  else if (target.tile) useTile(c, target.tile)
  settle(c)
  return done(c)
}

/** The length of a countdown goes by the pace, so it stays for as long. */
function setPace(state: GameState, steps: number): StepResult {
  if (!PACES.includes(steps) || steps === state.pace || state.urgent) {
    return unchanged(state)
  }
  return { state: { ...state, pace: steps }, events: [] }
}

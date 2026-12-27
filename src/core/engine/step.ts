import { PACES } from '../constants'
import { buildScene, closeDialogue, open, sysOf, type Ctx } from '../context'
import { canStep, deckAt, isWater, stairsAhead, STEP, stepFrom } from '../grid'
import { minute, stride } from '../minute'
import { swim } from '../pastimes'
import {
  goUpTo,
  isRopedOff,
  knock,
  takeStairs,
  useProp,
  useTile,
} from '../places'
import { RULEBOOK } from '../rulebook'
import { zombiesOf } from '../undead'
import { changePlaces, follow, shuffle } from '../zombies'
import { settle, underfoot } from './after-action'
import { targetOf } from './target'
import type { Action, Dir, GameState, Stairs, StepResult } from '../types'

const WAIT_MINUTES = 5

/** How long one wait takes. Shorter while there is something to watch. */
export const waitMinutes = ({ urgent, pastime, ship, player }: GameState) =>
  urgent ||
  pastime ||
  isWater(ship, player.x, player.y) ||
  zombiesOf(ship).some(npc => deckAt(ship, npc) === deckAt(ship, player))
    ? 1
    : WAIT_MINUTES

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
      return state.pastime?.stop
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
  state.pastime?.stop ? { ...state, pastime: undefined } : state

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
  swim(c)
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
  swim(c)
  settle(c)
  return done(c)
}

function move(
  state: GameState,
  { t, dir }: Extract<Action, { dir: Dir }>,
): StepResult {
  if (!isDir(dir)) return unchanged(state)
  if (t === 'face') return turn(state, dir, [])
  const { bag, player, ship } = state
  if (!canStep(state, dir)) {
    const bumped = turn(state, dir, [{ t: 'bumped' }])
    const x = player.x + STEP[dir][0]
    const y = player.y + STEP[dir][1]
    const isHandingOver =
      bag.includes('bills') &&
      zombiesOf(ship).some(npc => npc.x === x && npc.y === y)
    return isHandingOver ? interact(bumped.state) : bumped
  }
  const c = draft(state)
  const stairs = stairsAhead(ship, player, dir)
  if (stairs) return goThrough(c, stairs)
  c.s.player = { ...player, facing: dir }
  const passedId = changePlaces(c, stepFrom(ship, player, dir))
  c.ev.push({ t: 'moved' })
  swim(c)
  // The minutes of a swimmer go by one `wait` at a time, however they move.
  const isStroke = state.pastime?.id === 'swim' && c.s.pastime !== undefined
  if (!isStroke) stride(c)
  if (!c.s.result) underfoot(c)
  if (!isStroke) follow(c, passedId)
  settle(c)
  return done(c)
}

/** A step to another deck, unless there is something to read first. */
function goThrough(c: Ctx, stairs: Stairs): StepResult {
  if (isRopedOff(c.s, stairs)) {
    open(c, 'rope')
    return done(c)
  }
  const passedId = takeStairs(c, stairs)
  if (!c.s.result) underfoot(c)
  follow(c, passedId)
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
  swim(c)
  for (let n = 0; n < minutes && c.y.queue === queue; n++) {
    minute(c)
    shuffle(c)
  }
  settle(c)
  return done(c)
}

function interact(state: GameState): StepResult {
  const target = targetOf(state)
  if (!target) return unchanged(state)
  if (target.stairs) return move(state, { t: 'move', dir: 'up' })
  const c = draft(state)
  if (target.npc) goUpTo(c, target.npc)
  else if (target.prop) useProp(c, target.prop)
  else if (target.door) knock(c, target.door)
  else if (target.tile) useTile(c, target.tile)
  // Whoever squeezes past somebody may get out of the pool, or into it.
  swim(c)
  settle(c)
  return done(c)
}

/** Not during a countdown, whose length was worked out from the pace. */
function setPace(state: GameState, steps: number): StepResult {
  if (!PACES.includes(steps) || steps === state.pace || state.urgent) {
    return unchanged(state)
  }
  return { state: { ...state, pace: steps }, events: [] }
}

import { atStairs, awake, Player, settleDown, toStairs, visit } from '../player'
import {
  isWalkable,
  STEP,
  type Dir,
  type GameState,
  type PastimeId,
} from '@/core'
import { GameSession } from '@/game/session'

const SEED = 'deck'
const DIRS: Dir[] = ['up', 'down', 'left', 'right']

export const newSession = (seed = SEED, runId?: string) =>
  new GameSession({ runId, seed, mode: 'free', date: '2030-05-01' })

/** Reads on, or picks the first answer that is not crossed out. */
export const answer = (session: GameSession) => {
  const { dialogue } = session.getState()
  if (!dialogue) return
  const { page, pages, choices } = dialogue
  const isAsking = page >= pages.length - 1 && choices.length > 0
  session.dispatch(
    isAsking
      ? { t: 'choose', i: choices.findIndex(choice => !choice.disabled) }
      : { t: 'advance' },
  )
}

/** A voyage in which the player is free to walk. */
export const exploringSession = (seed?: string) => {
  const session = newSession(seed)
  while (session.getState().phase === 'dialogue') answer(session)
  return session
}

/** The voyage in which somebody has done all this. */
const sessionOf = ({ log }: Player) => {
  const session = newSession(SEED)
  for (const action of log) session.dispatch(action)
  return session
}

/** A voyage in which the player has just settled down. */
export const restingSession = (id: PastimeId = 'railing') => {
  const p = awake(SEED)
  settleDown(p, id)
  return sessionOf(p)
}

/** A voyage in which the player faces the stairs down. */
export const climbingSession = () => sessionOf(atStairs(SEED))

/** In front of the stairs that have a rope across. */
export const ropedOffSession = () => {
  const p = atStairs(SEED)
  p.go('up')
  toStairs(p, 11)
  return sessionOf(p)
}

/** Walks to the wardrobe in the cabin and puts on what hangs in it. */
export const takeJacket = (session: GameSession) => {
  const p = new Player(session.getState())
  visit(p, p.props('wardrobe', 'playerCabin'), 'Wear the life jacket')
  for (const action of p.log) session.dispatch(action)
}

/** Picks up what lies on the floor of the cabin. */
export const findSomething = (session: GameSession) => {
  const p = new Player(session.getState())
  visit(p, p.props('thing', 'playerCabin'))
  for (const action of p.log) session.dispatch(action)
}

/** Waits for the day to pass, answering whatever comes up. */
export const playOut = (session: GameSession) => {
  while (session.getState().phase !== 'ended') {
    if (session.getState().dialogue) answer(session)
    else session.dispatch({ t: 'wait' })
  }
}

/** How many tiles the player can walk this way. */
export const clearTiles = (state: GameState, dir: Dir) => {
  const [dx, dy] = STEP[dir]
  let { x, y } = state.player
  let count = 0
  while (isWalkable(state, x + dx, y + dy)) {
    x += dx
    y += dy
    count++
  }
  return count
}

/** A way with room for this many steps. */
export const openWay = (state: GameState, steps: number) => {
  const dir = DIRS.find(way => clearTiles(state, way) >= steps)
  if (!dir) throw new Error(`No room for ${steps} steps. Try another seed.`)
  return dir
}

import { awake } from '../player'
import { isWalkable, STEP, type Dir, type GameState } from '@/core'
import { GameSession } from '@/game/session'

const DIRS: Dir[] = ['up', 'down', 'left', 'right']

export const newSession = (seed = 'deck', runId?: string) =>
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

/** A voyage in which the player has just leaned on the railing. */
export const restingSession = (seed = 'deck') => {
  const p = awake(seed)
  while (!p.state.pastime) {
    if (p.state.dialogue) p.answer((_, open) => open[0]!)
    else p.approach(p.tiles('railing'))
  }
  const session = newSession(seed)
  for (const action of p.log) session.dispatch(action)
  return session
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

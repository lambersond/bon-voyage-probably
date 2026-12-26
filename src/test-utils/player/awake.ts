import { Player } from './player'
import { createGame, type GameState } from '@/core'

const DAYS = 200

/** Someone who has heard the welcome and is free to walk. */
export function awake(seed: string): Player {
  const p = new Player(createGame(seed))
  while (p.state.phase === 'dialogue') p.act({ t: 'advance' })
  return p
}

/** The same on the first day that is as it should be. */
export function awakeOn(fits: (state: GameState) => boolean): Player {
  for (let n = 0; n < DAYS; n++) {
    const p = awake(`day-${n}`)
    if (fits(p.state)) return p
  }
  throw new Error(`No day of ${DAYS} is like that`)
}

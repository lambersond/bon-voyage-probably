import { Player } from './player'
import { createGame } from '@/core'

/** Someone who has heard the welcome and is free to walk. */
export function awake(seed: string): Player {
  const p = new Player(createGame(seed))
  while (p.state.phase === 'dialogue') p.act({ t: 'advance' })
  return p
}

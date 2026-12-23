import { whims } from './whims'
import { targetOf, type Dir } from '@/core'
import type { Player } from '../player'

const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right']
const MAX_PRESSES = 15_000

/** Presses buttons. */
export function playRandom(p: Player, seed: number) {
  const whim = whims(seed)
  let heading: Dir = 'down'
  for (let n = 0; n < MAX_PRESSES && !p.over; n++) {
    if (p.state.phase === 'dialogue') {
      p.answer((_, open) => open[Math.floor(whim() * open.length)] ?? 0)
      continue
    }
    if (whim() < 0.2) heading = DIRS[Math.floor(whim() * 4)]!
    if (targetOf(p.state) && whim() < 0.1) p.act({ t: 'interact' })
    else p.act({ t: 'move', dir: heading })
  }
}

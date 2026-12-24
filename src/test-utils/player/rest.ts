import type { Player } from './player'
import type { Spot } from './types'
import type { PastimeId } from '@/core'

/** What each kind of rest is done on, and the answer that starts it. */
const WAYS: Record<PastimeId, [(p: Player) => Spot[], answer?: string]> = {
  railing: [p => p.tiles('railing')],
  swim: [p => p.tiles('pool'), 'Go for a swim'],
  poolside: [p => p.tiles('pool'), 'Sit on the edge'],
  deckChair: [p => p.props('deckChair'), 'Lie down'],
  chair: [p => p.props('chair'), 'Just sit'],
}

export const restSpots = (p: Player, id: PastimeId) => WAYS[id][0](p)

/** Goes to the nearest of these and settles down, whatever comes up. */
export function settleDown(
  p: Player,
  id: PastimeId,
  spots = restSpots(p, id),
): void {
  const [, answer = ''] = WAYS[id]
  for (let n = 0; n < 200 && !p.state.pastime; n++) {
    if (p.state.phase === 'dialogue') {
      p.answer((labels, open) =>
        labels.includes(answer) ? labels.indexOf(answer) : open[0]!,
      )
    } else p.approach(spots)
  }
  if (p.state.pastime?.id !== id) throw new Error(`No way to rest: ${id}`)
}

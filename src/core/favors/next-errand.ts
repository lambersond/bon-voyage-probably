import { doorsTo, tileOf } from '../grid'
import { isZombie } from '../undead'
import { broughtFor, stepOf } from './errands'
import { nameOf, placeOf, placeOfNpc, roomOf, whereIs } from './whereabouts'
import type { Errand } from '../context'
import type { GameState, Npc, Prop } from '../types'
import type { Next, StepDef } from './types'

/** For an errand that nobody has said yes to. */
const ASK = 'Ask {who}'

function nextWith(s: GameState, npc: Npc, { todo = ASK }: StepDef): Next {
  const tiles = [tileOf(s.ship, npc)]
  if (isZombie(npc) && !broughtFor(s, npc.id)) {
    return { hint: `${nameOf(npc)} is satisfied. A bill would help`, tiles }
  }
  const hint = todo
    .replace('{who}', whereIs(s, npc))
    .replace('{where}', placeOfNpc(s, npc))
  return { hint, tiles }
}

function nextAt(s: GameState, thing: Prop, { todo, locked }: StepDef): Next {
  const { bag, ship } = s
  const room = roomOf(ship, thing.roomId)
  const place = placeOf(s, room)
  if (!room.locked) {
    return {
      hint: todo!.replace('{where}', place),
      tiles: [tileOf(ship, thing)],
    }
  }
  if (bag.includes('fork')) {
    return {
      hint: locked!.replace('{where}', place),
      tiles: doorsTo(ship, room.id),
    }
  }
  const counters = ship.props.filter(p => p.kind === 'buffetCounter')
  return {
    hint: 'You need another fork. The buffet has forks',
    tiles: counters.map(p => tileOf(ship, p)),
  }
}

/** What to do for an errand now. */
export function nextForErrand(s: GameState, errand: Errand): Next {
  const step = stepOf(errand)
  if (!step) return { hint: '', tiles: [] }
  const { npcs, props } = s.ship
  const npc = npcs.find(n => n.id === step.npc)
  return npc
    ? nextWith(s, npc, step)
    : nextAt(
        s,
        props.find(p => p.id === errand.propId)!,
        step,
      )
}

import { isWater, lockedRoomAt, STEP, tileAt } from '../grid'
import { isCalm, isZombie } from '../undead'
import type { GameState, Npc, Prop } from '../types'
import type { Target } from './types'

const VERBS: Partial<Record<Prop['kind'], string>> = {
  waterFountain: 'Drink',
  sink: 'Sink',
  toilet: 'Toilet',
  bed: 'Bed',
  buffetCounter: 'Buffet',
  barCounter: 'Bar',
  noticeBoard: 'Read',
  wardrobe: 'Wardrobe',
  chair: 'Sit down',
  deckChair: 'Lie down',
  helm: 'Wheel',
  stage: 'Stage',
  medCabinet: 'Medicine',
  iceChunk: 'Ice',
  towelAnimal: 'Towel animal',
}

/** What `interact` would use: the thing ahead, else the thing underfoot. */
export function targetOf(state: GameState): Target | undefined {
  const { ship, player } = state
  const x = player.x + STEP[player.facing][0]
  const y = player.y + STEP[player.facing][1]
  const npc = ship.npcs.find(n => n.x === x && n.y === y)
  if (npc) return { npc }
  const isSwimming = isWater(ship, player.x, player.y)
  const ahead = ship.props.find(p => p.x === x && p.y === y)
  // Nobody lies down on a deck chair from the water.
  if (ahead && !(isSwimming && ahead.kind === 'deckChair')) {
    return { prop: ahead }
  }
  const tile = tileAt(ship, x, y)
  if ((tile === 'pool' && !isSwimming) || tile === 'railing') return { tile }
  const door = lockedRoomAt(ship, x, y)
  if (door) return { door }
  const under = ship.props.find(p => p.x === player.x && p.y === player.y)
  return under ? { prop: under } : undefined
}

/** Whether `interact` would take the player past a zombie. */
export function isSqueeze(state: GameState) {
  if (state.pastime?.stop || state.conditions.includes('bills')) return false
  const npc = targetOf(state)?.npc
  return npc !== undefined && isZombie(npc)
}

function describePerson(state: GameState, npc: Npc) {
  if (!isZombie(npc)) return `Talk to ${npc.name.replace(/^Your /, 'your ')}`
  if (!isSqueeze(state)) return 'Hand over the bill'
  return isCalm(state) ? 'Squeeze past' : 'Squeeze past, for a bite'
}

/** A short prompt for the thing `interact` would use, or undefined. */
export function describeTarget(state: GameState): string | undefined {
  if (state.phase !== 'explore') return undefined
  if (state.pastime?.stop) return state.pastime.stop
  const target = targetOf(state)
  if (!target) return undefined
  if (target.npc) return describePerson(state, target.npc)
  if (target.prop) return VERBS[target.prop.kind] ?? 'Look'
  if (target.door) return 'Locked. Knock'
  return target.tile === 'pool' ? 'Pool' : 'Lean on the railing'
}

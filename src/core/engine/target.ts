import {
  answersFor,
  cureFor,
  errandAt,
  fitting,
  isSomebodys,
  keysTo,
  labelOf,
  repairOf,
  stepOf,
} from '../favors'
import {
  canStep,
  deckAt,
  isWater,
  lockedRoomAt,
  stairsAhead,
  STEP,
  tileAt,
} from '../grid'
import { inText } from '../items'
import { paceOf, watchAt } from '../minute'
import { canSneakUp } from '../places'
import { isCalm, isZombie } from '../undead'
import type { GameState, Npc, Prop, Stairs, Watch } from '../types'
import type { Target } from './types'

const VERBS: Partial<Record<Prop['kind'], string>> = {
  waterFountain: 'Drink',
  sink: 'Sink',
  toilet: 'Toilet',
  bed: 'Bed',
  buffetCounter: 'Buffet',
  barCounter: 'Bar',
  giftCounter: 'Gifts',
  noticeBoard: 'Read',
  rota: 'Read',
  wardrobe: 'Closet',
  chair: 'Sit down',
  deckChair: 'Lie down',
  helm: 'Wheel',
  stage: 'Stage',
  medCabinet: 'Medicine',
  iceChunk: 'Ice',
  towelAnimal: 'Towel animal',
}

/** Why it costs nothing to be on a deck further down. */
const UNSEEN: Record<NonNullable<Watch['blind']>, string> = {
  dark: ': too dark to be seen',
  friends: ': they know you there',
  laundry: '',
  sticker: '',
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
  const stairs = stairsAhead(ship, player, player.facing)
  if (stairs) return { stairs }
  const under = ship.props.find(p => p.x === player.x && p.y === player.y)
  return under ? { prop: under } : undefined
}

/** Whether `interact` would take the player past a zombie. */
export function isSqueeze(state: GameState) {
  if (state.pastime?.stop || state.bag.includes('bills')) return false
  const npc = targetOf(state)?.npc
  return npc !== undefined && isZombie(npc) && !cureFor(state, npc.id)
}

function describePerson(state: GameState, npc: Npc) {
  if (!isZombie(npc)) {
    const verb = canSneakUp(state, npc) ? 'Sneak up on' : 'Talk to'
    return `${verb} ${npc.name.replace(/^Your /, 'your ')}`
  }
  const cure = cureFor(state, npc.id)
  if (cure) return `Give the ${inText(cure)}`
  if (!isSqueeze(state)) return 'Hand over the bill'
  return isCalm(state) ? 'Squeeze past' : 'Squeeze past and get bitten'
}

function describeProp(state: GameState, prop: Prop) {
  const { isBroken, item, kind } = prop
  if (item) {
    const verb = isSomebodys(state, prop) ? "Take somebody's" : 'Pick up the'
    return `${verb} ${inText(item)}`
  }
  const errand = errandAt(state, prop)
  if (errand) {
    const step = stepOf(errand)!
    return step.prompt ?? answersFor(state, step)[0]!.label
  }
  if (!isBroken) return VERBS[kind] ?? 'Look'
  const favor = repairOf(state)
  return fitting(state, favor).length > 0 ? labelOf(favor.id) : 'Out of order'
}

/** Says where it goes, and what it costs to be there. */
function describeStairs(state: GameState, { to, x, y }: Stairs) {
  if (!canStep(state, 'up')) return "Somebody's in the way"
  const { player, ship } = state
  const { number } = deckAt(ship, to)
  if (tileAt(ship, x, y) === 'lift')
    return `Linen elevator: up to deck ${number}`
  if (number < deckAt(ship, player).number) return `Up to deck ${number}`
  const { blind, every } = watchAt(state, to)
  const price = every > 0 ? `. ${paceOf(every)}` : ''
  return `Down to deck ${number}${blind ? UNSEEN[blind] : price}`
}

/** A short prompt for the thing `interact` would use, or undefined. */
export function describeTarget(state: GameState): string | undefined {
  if (state.phase !== 'explore') return undefined
  if (state.pastime?.stop) return state.pastime.stop
  const target = targetOf(state)
  if (!target) return undefined
  if (target.npc) return describePerson(state, target.npc)
  if (target.prop) return describeProp(state, target.prop)
  if (target.door) {
    return keysTo(state, target.door)
      ? `Unlock ${target.door.name}`
      : 'Locked. Knock'
  }
  if (target.stairs) return describeStairs(state, target.stairs)
  return target.tile === 'pool' ? 'Pool' : 'Lean on the railing'
}

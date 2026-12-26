import {
  BANDAGE_BELOW,
  canHeal,
  isIll,
  isZombie,
  MINUTES_TO_HEAL,
  REMEDIES,
  roomAt,
  SLOWER,
  WATER,
} from '@/core'
import type { Tip } from './types'

const { awake, resting } = MINUTES_TO_HEAL
const { fountain } = REMEDIES

/** What to know about staying well. The first that is due comes first. */
export const TIPS: readonly Tip[] = [
  {
    id: 'zombies',
    text: `Zombies take one step for every ${SLOWER} of yours. When one leans in, step away, or it bites.`,
    isDue: ({ ship }) => ship.npcs.some(npc => isZombie(npc)),
  },
  {
    id: 'ill',
    text: 'Being ill stops you from healing, even at rest. Drink a lot, nap in your cabin, and see the medic.',
    isDue: isIll,
  },
  {
    id: 'water',
    text: `Below ${WATER.heals} water you no longer heal. A fountain gives you ${fountain.water}, for free.`,
    isDue: ({ stats }) => stats.hydration < WATER.heals,
  },
  {
    id: 'health',
    text: `Rest to get well: sit, swim, lie down, or nap in your cabin. The medic sells bandages below ${BANDAGE_BELOW} health.`,
    isDue: state => canHeal(state) && state.stats.health < BANDAGE_BELOW,
  },
  {
    id: 'rest',
    text: `A minute goes by every second while you rest, and you heal ${awake / resting} times as fast.`,
    isDue: state => canHeal(state) && state.pastime !== undefined,
  },
  {
    id: 'germs',
    text: 'People leave germs on you. Wash your hands with soap before you eat, and when they feel busy.',
    isDue: ({ ship, player }) =>
      roomAt(ship, player.x, player.y)?.kind === 'buffet',
  },
]

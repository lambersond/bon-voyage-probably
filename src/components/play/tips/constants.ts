import {
  BANDAGE_BELOW,
  canHeal,
  isIll,
  isZombie,
  likenessOf,
  MINUTES_TO_HEAL,
  REMEDIES,
  roomAt,
  SLOWER,
  WATER,
} from '@/core'
import type { Tip } from './types'

const { awake, resting } = MINUTES_TO_HEAL
const { fountain } = REMEDIES

/** What to know, at the time. The first that is due comes first. */
export const TIPS: readonly Tip[] = [
  {
    id: 'zombies',
    text: `Zombies take one step for every ${SLOWER} of yours. When one leans in, step away, or it bites.`,
    panel: 'health',
    isDue: ({ ship }) => ship.npcs.some(npc => isZombie(npc)),
  },
  {
    id: 'ill',
    text: 'Being ill stops you from healing, even at rest. Drink a lot, nap in your cabin, and see the medic.',
    panel: 'health',
    isDue: isIll,
  },
  {
    id: 'water',
    text: `Below ${WATER.heals} water you no longer heal. A fountain gives you ${fountain.water}, for free.`,
    panel: 'health',
    isDue: ({ stats }) => stats.hydration < WATER.heals,
  },
  {
    id: 'health',
    text: `Rest to get well: sit, swim, lie down, or nap in your cabin. The medic sells bandages below ${BANDAGE_BELOW} health.`,
    panel: 'health',
    isDue: state => canHeal(state) && state.stats.health < BANDAGE_BELOW,
  },
  {
    id: 'rest',
    text: `A minute goes by every second while you rest, and you heal ${awake / resting} times as fast.`,
    panel: 'health',
    isDue: state => canHeal(state) && state.pastime !== undefined,
  },
  {
    id: 'bag',
    text: 'People will ask you for something sticky, metal, soft, loud or flat. Your bag says what each thing is like.',
    panel: 'bag',
    isDue: ({ bag }) => bag.some(item => likenessOf(item)),
  },
  {
    id: 'germs',
    text: 'People leave germs on you. Wash your hands with soap before you eat, and when they feel busy.',
    panel: 'health',
    isDue: ({ ship, player }) =>
      roomAt(ship, player.x, player.y)?.kind === 'buffet',
  },
]

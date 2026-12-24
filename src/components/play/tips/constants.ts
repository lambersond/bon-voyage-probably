import {
  BANDAGE_BELOW,
  CLEAN_MINUTES,
  MINUTES_TO_HEAL,
  REMEDIES,
  roomAt,
  WATER,
} from '@/core'
import type { Tip } from './types'

const { awake, resting } = MINUTES_TO_HEAL
const { fountain } = REMEDIES

/** What to know about staying well. The first that is due comes first. */
export const TIPS: readonly Tip[] = [
  {
    id: 'ill',
    text: 'Being ill dries you out and stops you from healing. Drink a lot, rest, and see the medic.',
    isDue: ({ conditions }) =>
      conditions.includes('norovirus') || conditions.includes('foodPoisoning'),
  },
  {
    id: 'water',
    text: `Below ${WATER.heals} water you no longer heal. A fountain gives you ${fountain.water}, for free.`,
    isDue: ({ stats }) => stats.hydration < WATER.heals,
  },
  {
    id: 'health',
    text: `Rest to get well: sit, swim, lie down, or nap in your cabin. The medic sells bandages below ${BANDAGE_BELOW} health.`,
    isDue: ({ stats }) => stats.health < BANDAGE_BELOW,
  },
  {
    id: 'rest',
    text: `A minute goes by every second while you rest, and you heal ${awake / resting} times as fast.`,
    isDue: ({ pastime }) => pastime !== undefined,
  },
  {
    id: 'germs',
    text: `Wash your hands with soap before you eat. It keeps most germs off for ${CLEAN_MINUTES} minutes.`,
    isDue: ({ ship, player }) =>
      roomAt(ship, player.x, player.y)?.kind === 'buffet',
  },
]

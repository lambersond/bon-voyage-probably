import {
  BANDAGE_BELOW,
  canHeal,
  deckAt,
  depthOf,
  describeTarget,
  isIll,
  isZombie,
  likenessOf,
  MINUTES_TO_HEAL,
  REMEDIES,
  roomAt,
  SLOWER,
  WATER,
  watchAt,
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
    id: 'below',
    text: 'The crew notices you here, faster on every deck. Each deck has an errand for you. Run it, and nobody there minds you.',
    panel: 'health',
    isDue: state =>
      depthOf(deckAt(state.ship, state.player)) > 0 &&
      watchAt(state, state.player).every > 0,
  },
  {
    id: 'sneak',
    text: 'From right behind somebody, you can reach into their pocket. Practice on whoever is in your cabin.',
    panel: 'health',
    isDue: state => describeTarget(state)?.startsWith('Sneak up') === true,
  },
  {
    id: 'fork',
    text: 'A fork opens locks. Read what the pin does, then pick the answer that fits. In your own cabin, nobody minds the noise.',
    panel: 'bag',
    isDue: ({ bag }) => bag.includes('fork'),
  },
  {
    id: 'watched',
    text: 'The crew has a file on you. Leave somebody a tip, do a favor, or have the file corrected by Guest Relations.',
    panel: 'health',
    isDue: ({ stats }) => stats.suspicion >= 50,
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

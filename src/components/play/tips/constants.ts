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
    text: "While you're sick, your health won't come back by itself. Drink a lot, nap in your cabin, and see the doctor.",
    panel: 'health',
    isDue: isIll,
  },
  {
    id: 'water',
    text: `Below ${WATER.heals} water, your health stops coming back by itself. A fountain gives you ${fountain.water}, for free.`,
    panel: 'health',
    isDue: ({ stats }) => stats.hydration < WATER.heals,
  },
  {
    id: 'health',
    text: `Rest to get well: sit, swim, lie down, or nap in your cabin. Below ${BANDAGE_BELOW} health, the doctor will sell you a bandage.`,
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
    text: "The crew gets suspicious down here, faster the deeper you go. Run a deck's errand, and they'll leave you alone there.",
    panel: 'health',
    isDue: state =>
      depthOf(deckAt(state.ship, state.player)) > 0 &&
      watchAt(state, state.player).every > 0,
  },
  {
    id: 'sneak',
    text: "From right behind somebody, you can pick their pocket. Practice on your cabin mate. They don't mind.",
    panel: 'health',
    isDue: state => describeTarget(state)?.startsWith('Sneak up') === true,
  },
  {
    id: 'fork',
    text: 'A fork opens locks. Read what the pin does, then pick the answer that fits. Practice on the safe in your cabin. Nobody minds the noise.',
    panel: 'bag',
    isDue: ({ bag }) => bag.includes('fork'),
  },
  {
    id: 'watched',
    text: 'The crew has a file on you now. To bring suspicion down, leave a tip, do a favor for free, or have Guest Relations correct the file.',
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
    text: 'You pick up germs from other people. Wash your hands with soap before you eat, and when you get a warning.',
    panel: 'health',
    isDue: ({ ship, player }) =>
      roomAt(ship, player.x, player.y)?.kind === 'buffet',
  },
]

import type { DeathCause } from '../types'
import type { Epitaph } from './types'

/**
 * What was carved, printed or mumbled. {time} and {ship} are filled in. A line
 * that is not true of every such death needs a condition.
 */
export const EPITAPHS: Record<DeathCause, readonly Epitaph[]> = {
  dehydration: [
    'Died of thirst at {time}, surrounded by water.',
    'There were fountains. There were several fountains.',
    'Dried up like beef jerky aboard the {ship}. Tap water was included.',
  ],
  norovirus: [
    "Left us at {time}. Everything they'd eaten had already left.",
    'Caught the bug from somebody who thought the soap sign was meant for other people.',
    {
      text: 'Used the hand sanitizer. Only the hand sanitizer.',
      when: m => m.flag('gelled') && !m.flag('washes'),
    },
  ],
  foodPoisoning: [
    'Was warned about the food by the food itself.',
    'Passed at {time}. So did lunch.',
    {
      text: 'Ate the shrimp. Is survived by the rest of the shrimp.',
      when: m => m.flag('shrimp'),
    },
  ],
  overboard: [
    'The photo came out great. The passenger did not.',
    'Left the {ship} early, without a refund.',
    'Read the sign that said DO NOT CLIMB. Used it as a step.',
  ],
  murderedByCrew: [
    'Guest Relations considers this guest resolved.',
    'Checked out at {time}. The crew carried the luggage, and then the guest.',
    {
      text: 'Was invited to see the laundry. Saw it.',
      when: m => m.flag('laundry'),
    },
  ],
  rogueWave: [
    'The captain called it a slight ripple. This guest believed the captain.',
    'Left the {ship} at {time}, over the side.',
    {
      text: 'Swept off the {ship} at {time}, still filming.',
      when: m => m.flag('filming'),
    },
  ],
  iceberg: [
    'Was going to go to the muster station right after this.',
    'The announcement said, "This is not a drill." For once, it was right.',
    'Late for the one appointment that mattered: the muster station, {time}.',
  ],
  satisfied: [
    'Gave this cruise five stars at {time}. Then ate the survey.',
    'Recommended the {ship} to a friend, and then bit the friend.',
    {
      text: 'Refused to pay four dollars for a water. Loves it here now.',
      when: m => m.flag('likesIt'),
    },
    {
      text: 'Was asked to hold still. Held still.',
      when: m => m.flag('heldStill'),
    },
    {
      text: 'Tried the shrimp. Then tried everybody else.',
      when: m => m.flag('shrimp'),
    },
  ],
  injury: [
    "Lost a fight with the ship at {time}. The ship didn't notice.",
    'The waiver covered this. The waiver covered exactly this.',
    'Walked it off. Not far.',
  ],
}

export const CABIN_EPITAPHS: readonly Epitaph[] = [
  'Lived. Left a two-star review. Booked again.',
  'Slept like a towel animal: folded, damp, facing the door.',
  'Did everything wrong in the right order.',
  {
    text: 'Survived the {ship}. Has a mug to prove it. The mug was $24.',
    when: m => m.carries('mug'),
  },
  {
    text: "Came home with a singing lobster. It hasn't stopped since.",
    when: m => m.carries('lobster'),
  },
  {
    text: "Kept the keys to somebody else's cabin. Slept just fine.",
    when: m => m.carries('keys') || m.carries('copy'),
  },
]

/** For whoever spends the night somewhere else: outside, indoors or below. */
export const AWAY_EPITAPHS: Record<
  'outside' | 'indoors' | 'below',
  readonly Epitaph[]
> = {
  outside: [
    'Found on deck at dawn, soaked with dew. Alive. Billed for the shower.',
    'Slept under the stars. Woke up under a seagull.',
  ],
  indoors: [
    'Fell asleep right where they sat. The crew vacuumed around them, twice.',
    'Spent the night on the carpet. The pattern should be off their face by Thursday.',
  ],
  below: [
    'Fell asleep in the crew area. Woke up with a mop and a shift.',
    'Found at dawn by the night shift. Was offered the day shift.',
  ],
}

/** For whoever lives through an outbreak, which makes a better story. */
export const OUTBREAK_EPITAPHS: readonly Epitaph[] = [
  'Survived by complaining. Will complain again.',
  {
    text: 'Cured a ship with paperwork. Was charged for the paper.',
    when: m => m.flag('spoiled'),
  },
  {
    text: 'Found a ship full of happy people. Put a stop to it.',
    when: m => m.flag('spoiled'),
  },
  {
    text: 'At midnight the bills went out. All of the screaming was about the bills.',
    when: m => m.flag('home') && !m.flag('spoiled'),
  },
  {
    text: 'Spent the evening on a ship full of satisfied guests. Then the bills came, and nobody was satisfied.',
    when: m => !m.flag('home') && !m.flag('spoiled'),
  },
]

export const ABANDONED_EPITAPH =
  'Went for a walk and never came back. Their towel is still saving a chair.'

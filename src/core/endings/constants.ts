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
    'Became jerky aboard the {ship}. Was not on the menu long.',
  ],
  norovirus: [
    'Left us at {time}, from both directions.',
    'Caught it from someone who had also read the sign.',
    {
      text: 'Used the hand gel. Only the hand gel.',
      when: m => m.flag('gelled') && !m.flag('washes'),
    },
  ],
  foodPoisoning: [
    'It was warm. It should not have been warm.',
    'Passed at {time}. So did lunch.',
    {
      text: 'The shrimp is survived by several other shrimp.',
      when: m => m.flag('shrimp'),
    },
  ],
  overboard: [
    'The photo was excellent. The phone is being dried in rice.',
    'Left the {ship} early, without a refund.',
    'Read the sign. Leaned on the sign.',
  ],
  murderedByCrew: [
    'Guest Relations has closed this file. And that hatch.',
    'Checked out late, at {time}. Was helped with the bags.',
    {
      text: 'Was invited to see the laundry. Saw it.',
      when: m => m.flag('laundry'),
    },
  ],
  rogueWave: [
    'The announcement said ripple. The announcement was brief.',
    'Left the {ship} at {time}, by the side.',
    {
      text: 'Swept off the {ship} at {time}, still filming.',
      when: m => m.flag('filming'),
    },
  ],
  iceberg: [
    'Was going to go to the muster station right after this.',
    'It had one job, and it was mostly under the water.',
    'Late for the only appointment that mattered, {time}.',
  ],
  satisfied: [
    'Left five stars at {time}. The review was one long vowel.',
    'Recommended the {ship} to a friend, and then to the arm of that friend.',
    {
      text: 'Would not pay four dollars for a water. Loves it here now.',
      when: m => m.flag('likesIt'),
    },
    {
      text: 'Was asked to hold still. Held still.',
      when: m => m.flag('heldStill'),
    },
    {
      text: 'Tried the shrimp. Told everyone.',
      when: m => m.flag('shrimp'),
    },
  ],
  injury: [
    'Defeated by the ship itself at {time}.',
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
    text: 'Came home with a lobster that sings. It has not stopped.',
    when: m => m.carries('lobster'),
  },
  {
    text: 'Kept the keys to a cabin that was not theirs. Slept well.',
    when: m => m.carries('keys') || m.carries('copy'),
  },
]

/** For whoever spends the night somewhere else: outside, indoors or below. */
export const AWAY_EPITAPHS: Record<
  'outside' | 'indoors' | 'below',
  readonly Epitaph[]
> = {
  outside: [
    'Found at dawn, outside, upholstered in dew. Alive. Billed.',
    'Slept somewhere with a view of a cabin. Not their own.',
  ],
  indoors: [
    'Slept where they sat down. Was vacuumed around, twice.',
    'Slept somewhere with a view of a cabin. Not their own.',
  ],
  below: [
    'Slept below the rope. Woke up with a mop and a shift.',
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
    text: 'At midnight the bills went out. The screaming was entirely about the bills.',
    when: m => m.flag('home') && !m.flag('spoiled'),
  },
  {
    text: 'Spent the night among satisfied guests. By morning there were none.',
    when: m => !m.flag('home') && !m.flag('spoiled'),
  },
]

export const ABANDONED_EPITAPH =
  'Wandered off mid-cruise. The buffet still asks after them.'

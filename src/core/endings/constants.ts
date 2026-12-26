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
      when: flag => flag('gelled') && !flag('washes'),
    },
  ],
  foodPoisoning: [
    'It was warm. It should not have been warm.',
    'Passed at {time}. So did lunch.',
    {
      text: 'The shrimp is survived by several other shrimp.',
      when: flag => flag('shrimp'),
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
      when: flag => flag('laundry'),
    },
  ],
  rogueWave: [
    'The announcement said ripple. The announcement was brief.',
    'Left the {ship} at {time}, by the side.',
    {
      text: 'Swept off the {ship} at {time}, still filming.',
      when: flag => flag('filming'),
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
      when: flag => flag('likesIt'),
    },
    {
      text: 'Was asked to hold still. Held still.',
      when: flag => flag('heldStill'),
    },
    {
      text: 'Tried the shrimp. Told everyone.',
      when: flag => flag('shrimp'),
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
  'Survived the {ship}. Has a mug to prove it. The mug was $24.',
  'Did everything wrong in the right order.',
]

export const OUTSIDE_EPITAPHS: readonly Epitaph[] = [
  'Found at dawn, outside, upholstered in dew. Alive. Billed.',
  'Slept somewhere with a view of a cabin. Not their own.',
]

/** For whoever lives through an outbreak, which makes a better story. */
export const OUTBREAK_EPITAPHS: readonly Epitaph[] = [
  'Survived by complaining. Will complain again.',
  {
    text: 'Cured a ship with paperwork. Was charged for the paper.',
    when: flag => flag('spoiled'),
  },
  {
    text: 'Found a ship full of happy people. Put a stop to it.',
    when: flag => flag('spoiled'),
  },
  {
    text: 'At midnight the bills went out. The screaming was entirely about the bills.',
    when: flag => flag('home') && !flag('spoiled'),
  },
  {
    text: 'Spent the night among satisfied guests. By morning there were none.',
    when: flag => !flag('home') && !flag('spoiled'),
  },
]

export const ABANDONED_EPITAPH =
  'Wandered off mid-cruise. The buffet still asks after them.'

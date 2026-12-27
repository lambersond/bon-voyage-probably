import type { Notice } from './types'

/** What the crew already knows about the day. The first that is true is up. */
export const DUTY_BOARD: readonly Notice[] = [
  {
    text: 'WHO TELLS THE CAPTAIN ABOUT THE ICE? Please sign here. Nobody has signed.',
    when: m => m.due('iceberg'),
  },
  {
    text: 'A WAVE IS DUE. Eat your soup before it does.',
    when: m => m.due('rogueWave'),
  },
  {
    text: 'THE SHRIMP HAS LEFT FOR THE BUFFET. It went by itself.',
    when: m => m.due('dodgyShrimp'),
  },
  {
    text: 'THE NEW BUTTON IS NOW BEHIND THE HORN. The captain never looks there.',
    when: m => m.due('powerLoss'),
  },
  {
    text: 'HAVE YOU SEEN THIS GUEST? Somebody has drawn a mustache on you. It suits you.',
    when: m => m.suspicion >= 50,
  },
]

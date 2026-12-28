import type { GoalWindow, Style } from './types'

export const EXPERT: Style = {
  thirsty: 50,
  careless: 0,
  lost: 0,
  washes: true,
  jacket: true,
  goals: true,
  helps: false,
  dares: false,
  bedtime: 1340,
}

/** A person who reads the hints, but not all, and does not know the way. */
export const SENSIBLE: Style = {
  thirsty: 35,
  careless: 0.3,
  lost: 0.4,
  washes: false,
  jacket: false,
  goals: true,
  helps: false,
  dares: false,
  bedtime: 1370,
}

/** Stays in the cabin and does nothing. */
export const HERMIT: Style = {
  thirsty: 40,
  careless: 0,
  lost: 0,
  washes: true,
  jacket: true,
  goals: false,
  helps: false,
  dares: false,
  bedtime: 480,
}

/** Answers a sensible person gives, by how they start. First match wins. */
export const WISE = [
  'Stand with the pipes',
  "Say you're lost",
  'Read the fire plan',
  'Give the',
  'Say hello',
  'Say you were putting',
  'Go to bed and end the day',
  "Print everybody's",
  'Keep moving',
  'Get to',
  'Call the doctor',
  'Wait for the mop',
  'Put it down',
  'Sniff the shrimp',
  'Politely decline',
  'Go. Now.',
  'Admire the folding',
  'Buy a glow stick',
  'Pay the bill',
  'Close it and tell',
  'Introduce yourself',
  'Stand here and smile',
  'Get down',
  'Get indoors',
  'Step over the rope',
  'Go on with your day',
  'Go to the muster',
  'Ask how many',
  'Take the $',
  'Say sorry',
  'Apologize',
  'Refuse to sign',
  'Mention the list',
  'Use ',
  'Slip them $',
  'Shout for',
  'Ask to be treated',
  'Get patched up',
]

/** Answers that anyone who can read would avoid. */
export const FOOLISH = [
  'Follow them',
  'Put both arms in the air',
  'Climb up',
  'Stage dive',
  'Eat it anyway',
  'Use that potted plant',
  'Hold still',
  'Reach into',
]

export const GOAL_LABELS: Record<string, string> = {
  briefing: 'Attend the briefing',
  stretch: 'Join the stretch',
  show: 'Watch the matinee',
  trivia: 'Join bar trivia',
  karaoke: 'Sing with the band',
  dinner: "Sit down to the captain's",
  lunch: 'Eat the hot lunch',
  swim: 'Go for a swim',
  sunbathe: 'Lie down',
  cocktail: 'Order the Blue One',
  checkup: 'Wait to be seen',
  captain: 'Shake hands',
  bills: 'Ask what cures',
}

/** When each goal can be started and must be started by. */
export const WINDOWS: Record<string, GoalWindow> = {
  briefing: [540, 585],
  stretch: [540, 590],
  show: [840, 890],
  trivia: [840, 900],
  karaoke: [1170, 1230],
  dinner: [1170, 1230],
  lunch: [690, 825],
  swim: [600, 1020],
  sunbathe: [600, 960],
  cocktail: [990, 1170],
  checkup: [540, 960],
  sunset: [1125, 1200],
  captain: [480, 1020],
  gossip: [480, 1140],
  crew: [480, 1080],
  laps: [480, 780],
  bills: [480, 1440],
}

export const PRICES: Record<string, number> = {
  dinner: 20,
  cocktail: 14,
  checkup: 10,
}

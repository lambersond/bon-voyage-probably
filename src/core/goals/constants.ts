import { expose, stat } from '../body'
import { MIDNIGHT, timeAt } from '../time'
import type { GoalDef } from './types'

/**
 * Each pair overlaps so that only one of the two fits in the day. One or two
 * pairs are always drawn, which is why nobody finishes everything.
 */
export const PAIRS: readonly (readonly [string, string])[] = [
  ['briefing', 'stretch'],
  ['show', 'trivia'],
  ['karaoke', 'dinner'],
]

/** The order feeds the random draws. Changing it changes every voyage. */
export const GOALS: readonly GoalDef[] = [
  {
    id: 'briefing',
    label: 'Attend the safety briefing',
    points: 180,
    from: timeAt(9),
    by: timeAt(9, 45),
    room: 'muster',
    offer: {
      label: 'Attend the briefing',
      hint: '60 minutes',
      minutes: 60,
      props: ['noticeBoard', 'chair'],
      effect: c => stat(c, 'suspicion', -10),
      text: [
        'You learn to put on a life jacket. You learn it four times.',
        "Then a video explains that you'll never need a life jacket.",
      ],
    },
  },
  {
    id: 'stretch',
    label: 'Join the poolside stretch class',
    points: 180,
    from: timeAt(9),
    by: timeAt(9, 50),
    room: 'pool',
    offer: {
      label: 'Join the stretch class',
      hint: '60 minutes, +6 health, -10 water',
      minutes: 60,
      props: ['deckChair', 'pool'],
      effect: c => {
        stat(c, 'health', 6)
        stat(c, 'hydration', -10)
      },
      text: [
        "You reach for the sky. The sky isn't interested.",
        'Something in your hip creaks like a cabin door.',
      ],
    },
  },
  {
    id: 'show',
    label: 'See the matinee',
    points: 220,
    from: timeAt(14),
    by: timeAt(14, 50),
    room: 'theatre',
    offer: {
      label: 'Watch the matinee',
      hint: '100 minutes',
      minutes: 100,
      props: ['stage', 'chair'],
      text: [
        'A magician makes a passenger disappear. The magician looks more surprised than anybody.',
        'For the encore, the band plays the same song, but proudly.',
      ],
    },
  },
  {
    id: 'trivia',
    label: 'Compete in bar trivia',
    points: 220,
    from: timeAt(14),
    by: timeAt(15),
    room: 'bar',
    offer: {
      label: 'Join bar trivia',
      hint: '90 minutes',
      minutes: 90,
      props: ['barCounter', 'table', 'chair'],
      text: [
        "Your team is called Reserved. That's what the sign on your table said.",
        "You come in second and win a pen. It doesn't write.",
      ],
    },
  },
  {
    id: 'karaoke',
    label: 'Sing at the late set',
    points: 240,
    from: timeAt(19, 30),
    by: timeAt(20, 30),
    room: 'theatre',
    offer: {
      label: 'Sing with the band',
      hint: "75 minutes, -8 water. You can't unsing it",
      minutes: 75,
      props: ['stage'],
      effect: c => stat(c, 'hydration', -8),
      text: [
        'You sing. The band follows you at a safe distance.',
        'Someone claps. It may have been a door.',
      ],
    },
  },
  {
    id: 'dinner',
    label: "Dress up for the captain's dinner",
    points: 240,
    from: timeAt(19, 30),
    by: timeAt(20, 30),
    room: 'buffet',
    offer: {
      label: "Sit down to the captain's dinner",
      hint: '90 minutes, $20, +10 health',
      minutes: 90,
      cost: 20,
      props: ['buffetCounter', 'table', 'chair'],
      effect: c => {
        stat(c, 'health', 10)
        stat(c, 'suspicion', -6)
      },
      text: [
        'Seven courses. Four of them are the same course, introduced again.',
        "The captain isn't there. The captain is never there.",
      ],
    },
  },
  {
    id: 'lunch',
    label: 'Eat a real hot lunch',
    points: 120,
    from: timeAt(11, 30),
    by: timeAt(13, 45),
    room: 'buffet',
    offer: {
      label: 'Eat the hot lunch',
      hint: '45 minutes, +10 health. Wash your hands first',
      minutes: 45,
      props: ['buffetCounter'],
      effect: c => {
        stat(c, 'health', 10)
        expose(c, 20 + c.s.outbreak * 3)
      },
      text: [
        "It's brown, it's hot, and it's included. You have three.",
        "The tongs were still warm from other people's hands. You try not to think about it.",
      ],
    },
  },
  {
    id: 'swim',
    label: 'Swim in the pool',
    points: 150,
    from: timeAt(10),
    by: timeAt(17),
    room: 'pool',
    at: 'pool',
    pastime: {
      id: 'swim',
      minutes: 30,
      text: [
        'Half an hour. Your fingers have aged forty years.',
        'You floated. For once you and the ship had the same job.',
      ],
    },
  },
  {
    id: 'sunbathe',
    label: 'Lie on a deck chair for ages',
    points: 130,
    from: timeAt(10),
    by: timeAt(16),
    room: 'pool',
    where: 'Any deck chair',
    at: 'deckChair',
    pastime: {
      id: 'deckChair',
      minutes: 45,
      text: [
        'You did nothing for 45 minutes. Nobody has ever done it better.',
        "You're two different colors now. The line in between is very sharp.",
      ],
    },
  },
  {
    id: 'cocktail',
    label: 'Drink a Blue One at the bar',
    points: 140,
    from: timeAt(16, 30),
    by: timeAt(19, 30),
    room: 'bar',
    offer: {
      label: 'Order the Blue One',
      hint: '40 minutes, $14, -18 water. It dries you out',
      minutes: 40,
      cost: 14,
      props: ['barCounter'],
      effect: c => stat(c, 'hydration', -18),
      text: [
        "It tastes like a color. Oddly, that color isn't blue.",
        'The drink is so thick that the little umbrella stands up on its own.',
      ],
    },
  },
  {
    id: 'checkup',
    label: 'Get your ears checked',
    points: 160,
    from: timeAt(9),
    by: timeAt(16),
    room: 'medical',
    offer: {
      label: 'Wait to be seen',
      hint: '75 minutes, $10',
      minutes: 75,
      cost: 10,
      props: ['medBed', 'medCabinet'],
      text: [
        "You read a magazine from a year you don't recognize.",
        "You have two ears. It's good to have that confirmed.",
      ],
    },
  },
  {
    id: 'sunset',
    label: 'Watch the sunset from the railing',
    points: 150,
    from: timeAt(18, 45),
    by: timeAt(20),
    room: 'outerDeck',
    where: 'Lean on any railing',
    at: 'railing',
    pastime: {
      id: 'railing',
      minutes: 30,
      text: [
        'The sun goes down without incident. You applaud.',
        'For a moment nobody is selling you anything.',
      ],
    },
  },
  {
    id: 'captain',
    label: "Shake the captain's hand",
    points: 230,
    from: timeAt(8),
    by: timeAt(17),
    room: 'bridge',
    offer: {
      label: 'Shake hands',
      hint: '10 minutes. That hand has shaken a lot of hands today',
      minutes: 10,
      props: [],
      effect: c => expose(c, 10),
      text: [
        "It's a firm handshake. The captain wipes it off right away.",
        'You get a signed photo of a different captain.',
      ],
    },
  },
  {
    id: 'gossip',
    label: 'Chat with 6 other passengers',
    points: 170,
    from: 0,
    by: timeAt(19),
    room: 'outerDeck',
    where: 'Anywhere, 6 passengers',
  },
  {
    id: 'crew',
    label: 'Learn the names of 6 crew members',
    points: 190,
    from: 0,
    by: timeAt(18),
    room: 'corridor',
    where: 'Anywhere, 6 crew members',
  },
  {
    id: 'laps',
    label: 'Walk 90 steps on the open deck',
    points: 150,
    from: 0,
    by: timeAt(13),
    room: 'outerDeck',
    where: 'Open deck, 90 steps',
    at: 'deck',
  },
]

/** Not drawn for the day. It comes with the zombies. */
export const BILLS: GoalDef = {
  id: 'bills',
  label: 'Give everyone their bill',
  points: 100,
  from: 0,
  by: MIDNIGHT,
  room: 'bar',
  at: 'barCounter',
}

/** Steps on the open deck. */
export const LAPS = 90

/** Goals per day. */
export const GOAL_COUNT = 6

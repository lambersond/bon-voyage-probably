import { expose, stat } from '../body'
import { timeAt } from '../time'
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
        'A video explains that this will not come up.',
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
      hint: '60 minutes, makes you thirsty',
      minutes: 60,
      props: ['pool', 'deckChair'],
      effect: c => {
        stat(c, 'health', 6)
        stat(c, 'hydration', -10)
      },
      text: [
        'You reach for the sky. The sky is not interested.',
        'Something in your hip makes the sound of a cabin door.',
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
        'A magician saws a deck plan in half. The deck plan is fine.',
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
        'Your team is called Table. It was on the table.',
        'You come second. You win a pen. It does not write.',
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
      hint: '75 minutes, and you cannot unsing it',
      minutes: 75,
      props: ['stage'],
      effect: c => stat(c, 'hydration', -8),
      text: [
        'You sing. The band follows you, the way one follows an ambulance.',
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
      hint: '90 minutes, $20',
      minutes: 90,
      cost: 20,
      props: ['buffetCounter', 'table', 'chair'],
      effect: c => {
        stat(c, 'health', 10)
        stat(c, 'suspicion', -6)
      },
      text: [
        'Seven courses. Four of them are the same course, introduced again.',
        'The captain does not attend. The captain never attends.',
      ],
    },
  },
  {
    id: 'lunch',
    label: 'Eat a proper hot lunch',
    points: 120,
    from: timeAt(11, 30),
    by: timeAt(13, 45),
    room: 'buffet',
    offer: {
      label: 'Eat the hot lunch',
      hint: '45 minutes. Wash your hands first',
      minutes: 45,
      props: ['buffetCounter'],
      effect: c => {
        stat(c, 'health', 10)
        expose(c, 20 + c.s.outbreak * 3)
      },
      text: [
        'It is brown, it is hot, and it is included. You have three.',
        'The tongs were warm from other hands. You try not to dwell on it.',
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
    offer: {
      label: 'Swim',
      hint: '60 minutes',
      minutes: 60,
      props: ['pool'],
      effect: c => {
        stat(c, 'health', 4)
        expose(c, c.s.outbreak * 4)
      },
      text: [
        'The water is warm. You decide to think it is heated.',
        'You float. For once you and the ship have the same job.',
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
    offer: {
      label: 'Lie down properly',
      hint: '75 minutes in the sun, very drying',
      minutes: 75,
      props: ['deckChair'],
      effect: c => stat(c, 'hydration', -10),
      text: [
        'You do nothing, competitively, for over an hour.',
        'You are now two colors. The line is quite sharp.',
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
      hint: '40 minutes, $14, and it dries you out',
      minutes: 40,
      cost: 14,
      props: ['barCounter'],
      effect: c => stat(c, 'hydration', -18),
      text: [
        'It tastes of a color. Not blue, oddly.',
        'The umbrella is load-bearing.',
      ],
    },
  },
  {
    id: 'checkup',
    label: 'Get your ears looked at',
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
        'You read a magazine from a year you do not recognize.',
        'You have two ears. It is good to have it confirmed.',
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
    where: 'Any railing',
    offer: {
      label: 'Watch the sunset',
      hint: '35 minutes. Both feet on the deck',
      minutes: 35,
      props: ['railing', 'lifeRing'],
      effect: c => stat(c, 'health', 3),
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
      hint: '10 minutes. Crew notice you up here',
      minutes: 10,
      props: [],
      effect: c => expose(c, 10),
      text: [
        'It is a firm handshake. The captain wipes it off at once.',
        'You are given a signed photo of a different captain.',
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
    label: 'Learn the names of 6 crew',
    points: 190,
    from: 0,
    by: timeAt(18),
    room: 'corridor',
    where: 'Anywhere, 6 crew',
  },
  {
    id: 'laps',
    label: 'Walk 90 steps on the open deck',
    points: 150,
    from: 0,
    by: timeAt(13),
    room: 'outerDeck',
    where: 'Open deck, 90 steps',
  },
]

/** Steps on the open deck. */
export const LAPS = 90

/** Goals per day. */
export const GOAL_COUNT = 6

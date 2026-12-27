import type { ItemId } from '../types'

/** What is in somebody's pocket, and what comes of it. */
interface Pocket {
  text: string
  money?: number
  suspicion?: number
  health?: number
  gets?: ItemId
  /** Whether the next pockets are easier after it. */
  isLesson?: boolean
}

/** By the id of the owner. The money is always that of a guest. */
export const POCKETS: Record<string, Pocket> = {
  captain: { text: 'A parking ticket. It is for the ship.' },
  cook: { text: 'A sandwich. It is from another ship.' },
  bartender: {
    text: 'A notebook: SECRETS, 2 FOR $5. Yours is on page one. You take page one.',
    suspicion: -10,
  },
  doctor: { text: 'A second lanyard. It says that the first one is real.' },
  muster: { text: 'A photo of six people. On the back it says THEY CAME.' },
  band: { text: 'Ear plugs. That explains the second half.' },
  clerk: {
    text: 'The price list from before the discount. It is the same list.',
  },
  security: {
    text: 'Your file. You take out page two. Page two was the good one.',
    suspicion: -25,
  },
  steward: { text: 'A small towel, folded into a smaller steward.' },

  mate: {
    text: '$12, and the key to your own cabin. They have had it since the airport.',
    money: 12,
  },
  chairman: {
    text: '$8, a ruler, and a smaller ruler, to check the ruler.',
    money: 8,
  },
  rival: {
    text: '$10, and a towel. Number ten. Nobody is supposed to know about ten.',
    money: 10,
  },
  widow: {
    text: 'A bar of soap, and her hand. "Forty years, dear," she says. "You go in from the left."',
    isLesson: true,
  },
  expert: {
    text: '$15, and a loyalty card. It is made out to his knee.',
    money: 15,
  },
  honeymoon: {
    text: '$10, and a speech. It begins: IF YOU ARE READING THIS, I HAVE FAINTED.',
    money: 10,
  },
  influencer: {
    text: '$8, and a second phone. It is filming your hand.',
    money: 8,
  },
  lawyer: {
    text: '$9, and a form. By taking it out you have agreed to it.',
    money: 9,
  },
  buffeteer: {
    text: 'A bread roll. Under it, an emergency bread roll. You declare an emergency.',
    health: 5,
  },
  birder: { text: '$5, and bird seed. Also, the bird.', money: 5 },
  conspiracist: {
    text: '$8, and a passport. It says Lyle. A note in it says: NICE TRY.',
    money: 8,
  },
  quizzer: {
    text: '$5, and the answers for this afternoon. All of them say PROBABLY.',
    money: 5,
  },
  lost: {
    text: '$5, and a map of a different ship. YOU ARE HERE is in the sea.',
    money: 5,
  },

  porter: {
    text: 'A luggage tag. It has your name on it. Your luggage does not.',
  },
  sleeper: {
    text: '$5, and a list of all who walk past, with times. You are on it. You are on it now.',
    money: 5,
  },
  window: { text: '$10, and a spare sea. It is folded twice.', money: 10 },

  messcook: { text: 'The recipe for the soup. Step one: DO NOT STOP.' },
  deckhand: { text: 'A paint brush, still wet. So is the pocket.' },
  escort: { text: 'A small mirror. On the back it says: CORNERS UP.' },
  mechanic: {
    text: 'A screwdriver, still in its wrapper. You take it in for questioning.',
    gets: 'screwdriver',
  },
  storekeeper: { text: 'A list of what is in this pocket. It says: 1 LIST.' },
  stowaway: { text: 'A label on a string. It says: IF FOUND, PLEASE DO NOT.' },
  engineer: {
    text: 'The notes of nine songs. All the pauses are marked in red.',
  },
  launderer: {
    text: 'Two socks. They do not match, but they have found each other. You adopt them.',
    gets: 'socks',
  },
  stoker: { text: 'A thermometer. It has gone as far as it can.' },
  judy: {
    text: 'A map of a different ship. It is not even the one that Trudy has.',
  },
}

export const POCKET_TEXT = {
  back: '{name} has their back to you. There is a pocket on it.',
  dark: 'It is dark.',
  lesson: 'You go in from the left.',
  witness: '{name} is looking.',
  caught:
    'A hand closes around yours. "That is my pocket," says {name}. "You are in it."',
  paid: 'Oh. Carry on.',
  noted: 'Yours is the one on you. I will write that down.',
  /** From the person in the player's own cabin. It goes no further. */
  mate: 'That is my pocket. Yours is in your own pants. Look there first.',
} as const

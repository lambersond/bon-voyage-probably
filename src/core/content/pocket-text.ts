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
  captain: { text: "A parking ticket. It's for the ship." },
  cook: { text: "A sandwich. The wrapper says it's from another ship." },
  bartender: {
    text: 'A notebook: SECRETS, 2 FOR $5. Yours is on page one. You tear out page one.',
    suspicion: -10,
  },
  doctor: { text: 'A spare badge. It says: MY OTHER BADGE IS REAL.' },
  muster: {
    text: 'A photo of six people in life jackets. On the back it says: THEY CAME TO THE DRILL.',
  },
  band: { text: 'Earplugs. Not even the band wants to hear the band.' },
  clerk: {
    text: "The price list from before the discount. It's the same list.",
  },
  security: {
    text: 'Your file. You take out page two. Page two had all the good stuff.',
    suspicion: -25,
  },
  steward: {
    text: 'A small towel, folded into a tiny steward. It looks tired.',
  },

  mate: {
    text: "$12, and your own cabin key. So that's where it's been since check-in.",
    money: 12,
  },
  chairman: {
    text: '$8, a ruler, and a smaller ruler, to check the ruler.',
    money: 8,
  },
  rival: {
    text: "$10, and a towel. It's number ten. Nobody's supposed to know about number ten.",
    money: 10,
  },
  widow: {
    text: 'A bar of soap, and her hand. "I did this for forty years, dear," she says. "Go in from the left. It\'s easier."',
    isLesson: true,
  },
  expert: {
    text: "$15, and a loyalty card. After 40 cruises, he's one stamp away from a free coffee.",
    money: 15,
  },
  honeymoon: {
    text: '$10, and a wedding speech. It begins: IF YOU ARE READING THIS, I HAVE FAINTED.',
    money: 10,
  },
  influencer: {
    text: "$8, and a second phone. It's filming your hand.",
    money: 8,
  },
  lawyer: {
    text: "$9, and a form. By taking it out, you've agreed to it.",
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
    text: "$5, and the answers for this afternoon's trivia. They all say PROBABLY.",
    money: 5,
  },
  lost: {
    text: '$5, and a map of a different ship. The YOU ARE HERE dot is in the ocean.',
    money: 5,
  },

  porter: {
    text: "A luggage tag. It has your name on it. Your luggage doesn't.",
  },
  sleeper: {
    text: "$5, and a list of everybody who walks by, with times. You're the last one on it. The time is NOW.",
    money: 5,
  },
  window: {
    text: "$10, and a second photo of the ocean, folded up. In this one, it's raining.",
    money: 10,
  },

  messcook: {
    text: 'The recipe for the soup. It starts with step two. Nobody remembers step one.',
  },
  deckhand: {
    text: 'A paintbrush, still wet. So is the pocket. So is your hand.',
  },
  escort: {
    text: 'A small mirror. A note on the back says: TO SMILE, LIFT BOTH CORNERS.',
  },
  mechanic: {
    text: "A screwdriver, still in its wrapper. The mechanic clearly doesn't need it. You keep it.",
    gets: 'screwdriver',
  },
  storekeeper: {
    text: 'A list of everything in this pocket. It says: 1 LIST.',
  },
  stowaway: {
    text: 'A tag on a string. It says: IF FOUND, PLEASE LOOK THE OTHER WAY.',
  },
  engineer: {
    text: "Sheet music for the band's nine songs. Every pause is crossed out in red: THE ENGINE STOPS WHEN THEY DO.",
  },
  launderer: {
    text: "Two socks. They don't match, but they've found each other. You adopt them.",
    gets: 'socks',
  },
  stoker: { text: "A thermometer. It's gone as high as it can go." },
  judy: {
    text: 'A map of a different ship. A note on it says: TURN LEFT UNTIL TRUDY.',
  },
}

export const POCKET_TEXT = {
  back: "{name} is facing the other way. There's a pocket within easy reach.",
  dark: "It's too dark for anybody to see you.",
  lesson: "This time, you'll go in from the left.",
  witness: '{name} is watching.',
  caught:
    'A hand closes around yours. "That\'s my pocket," says {name}. "You\'re in it."',
  paid: "Oh. Well, don't let me stop you.",
  noted:
    "You lost your pocket, and you looked for it on me? I'm writing that down.",
  /** From the person in the player's own cabin. It goes no further. */
  mate: "That's my pocket. Yours is on your own pants. Look there first.",
} as const

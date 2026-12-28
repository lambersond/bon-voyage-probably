/** What a pin is like, and the answer that moves it. */
interface Pin {
  answer: string
  hint: string
  clues: readonly string[]
}

/** The answers are always offered in this order. */
export const PINS: readonly Pin[] = [
  {
    answer: 'Push hard',
    hint: "For a pin that's stuck",
    clues: [
      "It hasn't moved since the maiden voyage.",
      "It won't budge. Somebody has painted over it, twice.",
      "It sits there like a towel saving a chair. It won't move for anybody.",
      "It's rusted in place. It seems happy there.",
    ],
  },
  {
    answer: 'Barely touch it',
    hint: "For a pin that's loose",
    clues: [
      'It wobbles. It would rather not be touched at all.',
      'It moves if you just breathe on it.',
      "It's hanging by a thread. The thread looks tired.",
      "It dangles. One hard push, and it'll end up in the next cabin.",
    ],
  },
  {
    answer: 'Press and wait',
    hint: 'For a pin that jumps back',
    clues: [
      'It goes in, and it pops right back out. It never gives up.',
      "It's bouncy. Somebody put in the spring from a pen.",
      'Down it goes. Up it comes. It can do this all day.',
      'It keeps coming back up, like the stew.',
    ],
  },
]

export const LOCK_TEXT = {
  keyhole:
    "That keyhole is just wide enough for a bent fork. The buffet has some. There's one in your closet, too.",
  /** For whoever knocks where somebody hides. */
  hiding: "Locked. Behind the door, somebody's holding their breath.",
  headOffice:
    'Locked. The sign says: HEAD OFFICE. GUESTS ARE ASKED NOT TO FIND THIS DOOR.',
  /** After the first mistake with a fork, and after the second. */
  scrapes: [
    "Scrape. That was loud. The fork is bent a little more. It'll survive one more mistake.",
    "Scrape. Down the corridor, somebody stops humming. The fork won't survive another mistake.",
  ],
  broken:
    'The fork gives up. It was a good fork. It never asked for this. The buffet has others.',
  steps:
    "Click. Then footsteps. Somebody from the crew is coming, whistling one of the band's songs.",
  /** For whoever has walked away from that, and comes back. */
  again:
    'Footsteps again, and the same song. The whistler got to the end of the corridor and turned around.',
  plan: 'You read the fire plan: IN CASE OF FIRE, STAY CALM AND PAY AT THE EXIT. The whistling goes by.',
  ignored:
    'The whistler walks right past you, too busy looking for the high note.',
  asked: '"Lost?" they ask. "Yes," you say, with a fork in the door.',
  open: 'Click. It opens. You feel very clever, and slightly wanted.',
  /** The safe in the player's own wardrobe: a mistake, and what is in it. */
  alone:
    "Scrape. Nobody minds, because it's your own cabin. Anywhere else, the crew would hear it.",
  safe: "Click. There's $20 in the safe, and a note in your own handwriting: FOR EMERGENCIES, OR A SECOND DESSERT.",
} as const

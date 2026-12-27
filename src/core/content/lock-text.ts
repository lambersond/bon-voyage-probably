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
    hint: 'For a pin that is stuck',
    clues: [
      'It has not moved since the maiden voyage.',
      'Somebody has painted over it. Twice.',
      'It sits there like a towel on a chair. It will not move for just anybody.',
      'It has rusted in. It likes it there.',
    ],
  },
  {
    answer: 'Barely touch it',
    hint: 'For a pin that is loose',
    clues: [
      'It wobbles. It would like to be left alone.',
      'It moves when you breathe.',
      'It hangs by a thread. The thread is tired.',
      'It dangles. One good push, and it would be in another cabin.',
    ],
  },
  {
    answer: 'Press and wait',
    hint: 'For a pin that jumps back',
    clues: [
      'It goes in, and it comes straight out again. It is an optimist.',
      'It bounces. Somebody has put in the spring of a pen.',
      'Down it goes. Up it comes. It has all day.',
      'It keeps coming back up, like the stew.',
    ],
  },
]

export const LOCK_TEXT = {
  keyhole:
    'There is a keyhole, about as wide as a fork. The buffet has forks. There is one in your wardrobe, too.',
  /** For whoever knocks where somebody hides. */
  hiding: 'Locked. Behind the door, somebody holds their breath.',
  headOffice:
    'Locked. HEAD OFFICE, says the sign. GUESTS ARE ASKED NOT TO FIND THIS DOOR.',
  /** After the first mistake with a fork, and after the second. */
  scrapes: [
    'Scrape. That was loud. The fork is a little more bent. So is your story.',
    'Scrape. Down the corridor somebody stops humming. The fork will not take another one.',
  ],
  broken:
    'The fork gives up. It was a good fork. It never asked for this. The buffet has others.',
  steps:
    'Click. Then steps. Somebody is coming, and they are whistling one of the nine songs.',
  /** For whoever has walked away from that, and comes back. */
  again:
    'The steps again, and the same song. They have reached the end of the corridor, and turned around.',
  plan: 'IN CASE OF FIRE, says the plan, STAY CALM AND PAY AT THE EXIT. The whistling goes by.',
  ignored: 'They walk by. They are busy looking for the high note.',
  asked: '"Lost?" they ask. "Yes," you say, with a fork in the door.',
  open: 'Click. It opens. You feel very clever, and slightly wanted.',
  /** The safe in the player's own wardrobe: a mistake, and what is in it. */
  alone:
    'Scrape. Nobody comes. This is your own cabin. Elsewhere, somebody would.',
  safe: 'Click. There are $20 in it, and a note in your own hand: FOR EMERGENCIES, OR A SECOND DESSERT.',
} as const

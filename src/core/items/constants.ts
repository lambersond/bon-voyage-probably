import type { ItemId } from '../types'
import type { ItemDef } from './types'

/** What the bag says about each thing in it, and what comes of it. */
export const ITEMS: Record<ItemId, ItemDef> = {
  jacket: {
    name: 'Life jacket',
    note: 'Hot and ugly. You float in it, though.',
  },
  sticker: {
    name: 'Visitor sticker',
    note: 'HELLO I AM ALLOWED. Below deck 10: HALF ALLOWED.',
  },
  names: {
    name: 'List of names',
    note: 'Guests nobody would miss. The crew would miss the list.',
  },
  ice: {
    name: 'Lump of iceberg',
    note: 'Ten thousand years old. A bartender would know what to do.',
  },
  glowStick: {
    name: 'Glow stick',
    note: 'Pink. You see further, and trip on less.',
  },
  bills: {
    name: 'Final bills',
    note: 'One for everybody aboard. Hand them out. Mind the teeth.',
  },
  toffee: {
    name: 'Iceberg toffee',
    note: 'Nine tenths of it is under the wrapper.',
    quality: 'sticky',
    gift: 'Toffee, for my nephew. His dentist will write to thank you.',
    repair: 'The toffee sets. It will still hold when the ship does not.',
  },
  mug: {
    name: 'Enamel mug',
    note: 'It says I SURVIVED. Small print: SO FAR.',
    quality: 'metal',
    gift: 'The mug, for my uncle. He will turn it over to look for the price.',
    repair: 'The mug holds. The lifeboat is now worth $24 more.',
  },
  pillow: {
    name: 'Neck pillow',
    note: 'Shaped like this ship. It goes down slowly.',
    quality: 'soft',
    gift: 'A neck pillow, for my cat. Nobody has ever found her neck.',
    repair: 'It fills the gap. The chair now has better support than you do.',
  },
  lobster: {
    name: 'Singing lobster',
    note: 'It has a switch. The switch says ON and MORE.',
    quality: 'loud',
    gift: 'The lobster, for the neighbors. It knows what they did.',
  },
  postcard: {
    name: 'Postcard',
    note: 'A ship, but another one. Ours was not ready.',
    quality: 'flat',
    gift: 'A postcard, for my landlord. The ship looks nothing like the picture. He will understand.',
    repair: 'The other ship goes under the leg. It is carrying this one now.',
  },
  copy: {
    name: 'Copy of the keys',
    note: 'It works. They have one of yours, too.',
    quality: 'key',
  },
  tape: {
    name: 'Roll of tape',
    note: 'Most of this ship is made of it.',
    quality: 'sticky',
    gift: 'Tape, for my nephew. He said sticky. He did not say fun.',
    repair: 'You tape it until it stops. The roll says: KEEP AWAY FROM WATER.',
  },
  glue: {
    name: 'Bottle of glue',
    note: 'FOR INTERNAL USE ONLY. The ship, one hopes.',
    quality: 'sticky',
    gift: 'Glue, for my nephew. His parents will call. Do not pick up.',
    repair: 'You glue it. It holds. So does your thumb, for a minute.',
  },
  ladle: {
    name: 'Soup ladle',
    note: 'Somewhere, soup is being served by hand.',
    quality: 'metal',
    gift: 'A ladle, for my uncle. He likes metal. He meant the music.',
    repair: 'The ladle holds. Seats: 40. Cup holders: 2. Ladles: 1.',
  },
  screwdriver: {
    name: 'Screwdriver',
    note: 'It has never been used. That explains a lot.',
    quality: 'metal',
    gift: 'A screwdriver, for my uncle. He is always ordering those.',
    repair:
      'You leave the screwdriver in. It is now the best part of the boat.',
  },
  slipper: {
    name: 'Slipper',
    note: 'One slipper, complimentary. The other one is $9.',
    quality: 'soft',
    gift: 'One slipper, for my cat. She only wanted the one.',
    repair: 'It goes under the short leg. It is the best-dressed leg on deck.',
  },
  socks: {
    name: 'Pair of socks',
    note: 'Clean. You did not check. You just decided.',
    quality: 'soft',
    gift: 'Socks! For my cat. Yes. Not for me. I will be fine.',
    repair: 'The socks go over the sharp bit. The chair stops biting.',
  },
  whistle: {
    name: 'Whistle',
    note: 'Off a life jacket. In your defense, it was loose.',
    quality: 'loud',
    gift: 'A whistle, for the neighbors. For their four-year-old, to be exact.',
  },
  maraca: {
    name: 'Maraca',
    note: 'One of two. The other one is still at large.',
    quality: 'loud',
    gift: 'One maraca, for the neighbors. Their baby will find a use for it. At night.',
  },
  brochure: {
    name: 'Brochure',
    note: 'It says UNSINKABLE. It is damp.',
    quality: 'flat',
    gift: 'The brochure, for my landlord. UNSINKABLE. He said that about the roof.',
    repair: 'Folded four times, the brochure is finally holding something up.',
  },
  photo: {
    name: 'Gangway photo',
    note: 'You, coming aboard, mid-blink. They wanted $29 for it.',
    quality: 'flat',
    gift: 'You, for my landlord? He will ask who that is. That buys me a month.',
    repair:
      'The photo goes under the leg, face down. It is better for everyone.',
  },
  trumpet: {
    name: 'Trumpet',
    note: 'There is soup in it.',
    quality: 'loud',
  },
  towel: {
    name: 'Numbered towel',
    note: 'Number 4 of 9. It has been ironed. It has been briefed.',
    quality: 'soft',
  },
  wrench: {
    name: 'Wrench',
    note: 'It is engraved: FOR CHAIRS ONLY.',
    quality: 'metal',
  },
  keys: {
    name: 'Keys',
    note: 'The tag says {cabin}. It also says NOT LIABLE.',
    quality: 'key',
  },
  fork: {
    name: 'Bent fork',
    note: 'It opens locks, if you listen to them. Three mistakes.',
  },
  overalls: {
    name: 'Boiler suit',
    note: 'It says TREVOR. Below deck 10, that is you.',
  },
  plate: {
    name: 'Covered plate',
    note: 'Still warm. It smells of a meal, not of a buffet.',
  },
  gong: {
    name: 'Dinner gong',
    note: 'For dinner, and for everybody who missed it.',
  },
  diploma: {
    name: 'Diploma from Paris',
    note: 'On a flour bag, in gravy. It is spelled with feeling.',
  },
  form: {
    name: 'Form 12-B',
    note: 'Proof of absence. To be signed by whoever is not there.',
  },
  coffee: {
    name: 'Sack of coffee',
    note: 'CREW COFFEE. If found upstairs, it is soil.',
  },
  card: {
    name: 'Birthday card',
    note: 'Signed by all the crew. Two of them signed as witnesses.',
  },
  cleanTowel: {
    name: 'Clean towel',
    note: 'Still warm. Somebody has been out for it since day one.',
  },
  leftover: {
    name: 'Leftover part',
    note: 'It belongs to the ship. The ship has not noticed.',
  },
  manual: {
    name: 'Towel manual',
    note: 'Page 1: swan. The other pages have let themselves out.',
  },
}

/** What the gift shop sells, and for how many dollars. */
export const PRICE_LIST: readonly (readonly [ItemId, number])[] = [
  ['postcard', 4],
  ['toffee', 8],
  ['copy', 12],
  ['pillow', 16],
  ['lobster', 19],
  ['mug', 24],
]

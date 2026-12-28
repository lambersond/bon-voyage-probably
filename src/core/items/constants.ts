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
    note: 'It says HELLO I AM ALLOWED. Below deck 10: half the suspicion.',
  },
  names: {
    name: 'List of names',
    note: 'Guests nobody would miss. The crew would miss the list.',
  },
  ice: {
    name: 'Chunk of iceberg',
    note: 'Ten thousand years old. A bartender would know what to do.',
  },
  glowStick: {
    name: 'Glow stick',
    note: 'Pink. In the dark, you see farther and trip over less.',
  },
  bills: {
    name: 'Final bills',
    note: 'One for everybody aboard. Start with the guests who bite.',
  },
  toffee: {
    name: 'Iceberg toffee',
    note: 'Nine tenths of it is wrapper.',
    quality: 'sticky',
    gift: 'Toffee, for my nephew. His dentist will write to thank you.',
    repair:
      "The toffee sets, and the leak stops. It'll hold longer than the ship.",
  },
  mug: {
    name: 'Enamel mug',
    note: 'It says I SURVIVED. Small print: SO FAR.',
    quality: 'metal',
    gift: "The mug's for my uncle. He'll turn it over to look for the price.",
    repair: 'The mug holds. The lifeboat is now worth $24 more.',
  },
  pillow: {
    name: 'Neck pillow',
    note: 'Shaped like this ship. It goes down slowly.',
    quality: 'soft',
    gift: 'A neck pillow, for my cat. Nobody has ever found her neck.',
    repair:
      'The pillow fills the gap. The chair now has better back support than you do.',
  },
  lobster: {
    name: 'Singing lobster',
    note: 'It has a switch. The switch says ON and MORE.',
    quality: 'loud',
    gift: "The singing lobster goes to the neighbors. It's payback for the leaf blower.",
  },
  postcard: {
    name: 'Postcard',
    note: "It shows another ship. Ours wasn't finished yet.",
    quality: 'flat',
    gift: 'A postcard, for my landlord. The ship looks nothing like the picture. He writes his ads that way, too.',
    repair:
      "The postcard goes under the short leg. The table stops rocking. The ship doesn't.",
  },
  copy: {
    name: 'Copy of the keys',
    note: 'It works. The gift shop has a copy of yours, too.',
    quality: 'key',
  },
  tape: {
    name: 'Roll of tape',
    note: 'Most of this ship is made of it.',
    quality: 'sticky',
    gift: "Tape, for my nephew. He said sticky. He didn't say fun.",
    repair:
      'You tape it up until it stops leaking. The roll says: KEEP AWAY FROM WATER.',
  },
  glue: {
    name: 'Bottle of glue',
    note: 'FOR INTERNAL USE ONLY. You hope that means inside the ship.',
    quality: 'sticky',
    gift: "Glue, for my nephew. His parents will call. Don't pick up.",
    repair: 'The glue stops the leak. It also holds your thumb, for a minute.',
  },
  ladle: {
    name: 'Soup ladle',
    note: 'Somewhere, soup is being served by hand.',
    quality: 'metal',
    gift: 'A ladle, for my uncle. He told me he likes metal. I think he meant the music.',
    repair:
      'The ladle holds. The boat now has 40 seats, 2 cup holders, and 1 ladle.',
  },
  screwdriver: {
    name: 'Screwdriver',
    note: 'It has never been used. That explains a lot about this ship.',
    quality: 'metal',
    gift: 'A screwdriver, for my uncle. He orders those at every bar.',
    repair:
      "You leave the screwdriver in the hole. It's now the best part of the boat.",
  },
  slipper: {
    name: 'Slipper',
    note: 'One slipper, complimentary. The other one is $9.',
    quality: 'soft',
    gift: "One slipper, for my cat. That's fine. She only ever destroys the left one.",
    repair:
      "The slipper goes on the wobbly leg. It's now the best-dressed leg on deck.",
  },
  socks: {
    name: 'Pair of socks',
    note: "Clean. You didn't check. You just decided.",
    quality: 'soft',
    gift: "Socks! For my cat. Yes. Not for me. I'll be fine.",
    repair: 'The socks go over the sharp parts. The chair stops biting.',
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
    note: "It says UNSINKABLE. It's damp.",
    quality: 'flat',
    gift: 'The brochure, for my landlord. It says UNSINKABLE. He says that about my kitchen floor, too.',
    repair: 'Folded four times, the brochure is finally holding something up.',
  },
  photo: {
    name: 'Gangway photo',
    note: 'You, coming aboard, mid-blink. They wanted $29 for it.',
    quality: 'flat',
    gift: "A photo of you, for my landlord? He'll be so confused, he'll forget the rent. Perfect.",
    repair:
      "The photo goes under the short leg, face down. It's better for everyone.",
  },
  trumpet: {
    name: 'Trumpet',
    note: 'It belongs to the band. So does the soup in it.',
    quality: 'loud',
  },
  towel: {
    name: 'Numbered towel',
    note: "Number 4 of 9. It's been ironed. Somebody takes this seriously.",
    quality: 'soft',
  },
  wrench: {
    name: 'Wrench',
    note: "It's engraved: FOR CHAIRS ONLY.",
    quality: 'metal',
  },
  keys: {
    name: 'Keys',
    note: 'The tag says {cabin}. It also says NOT LIABLE.',
    quality: 'key',
  },
  fork: {
    name: 'Bent fork',
    note: 'It opens locks, if you listen. The third mistake breaks it.',
  },
  overalls: {
    name: 'Crew jumpsuit',
    note: "It says TREVOR. Below deck 10, that's you.",
  },
  plate: {
    name: 'Covered plate',
    note: 'Still warm. It smells like a real meal, not like the buffet.',
  },
  gong: {
    name: 'Dinner gong',
    note: 'The night shift sleeps through everything but dinner.',
  },
  diploma: {
    name: 'Diploma from Paris',
    note: 'Written in gravy, on a flour bag. The spelling is a guess.',
  },
  form: {
    name: 'Form 12-B',
    note: "Proof of absence. To be signed by the person who isn't here.",
  },
  coffee: {
    name: 'Sack of coffee',
    note: "The sack says CREW COFFEE. If a guest asks, it's dirt.",
  },
  card: {
    name: 'Birthday card',
    note: 'The whole crew signed it. Nobody wanted to deliver it.',
  },
  cleanTowel: {
    name: 'Clean towel',
    note: 'Still warm. Trudy has been looking for a towel since day one.',
  },
  leftover: {
    name: 'Leftover part',
    note: "It came out of the ship. The ship hasn't noticed yet.",
  },
  manual: {
    name: 'Towel manual',
    note: 'Page 1: the swan. The other animals have let themselves out.',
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

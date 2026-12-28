import type { ItemId, RoomKind } from '../types'
import type { AnswerDef, BrokenDef, GiftsDef, LostDef, Use } from './types'

/** Points for each favor, whatever it was. */
export const FAVOR_POINTS = 35

/** Points for an errand, by the deck that it leads to. */
export const ERRAND_POINTS: Record<number, number> = { 11: 60, 12: 80, 14: 100 }

/**
 * The decks that the first errand of the day may lead to. Half of the time it
 * is only the first one of the crew.
 */
export const FIRST_ERRANDS: readonly number[] = [
  11, 11, 11, 11, 11, 12, 12, 12, 14, 14,
]

/** The answer of whoever would rather not. They can still ask again. */
export const NOT_TODAY: AnswerDef = { label: 'Not today', stays: true }

/** People at home who get something. */
export const GIFT_COUNT = 3

/** On this many days in a hundred, what somebody has lost is their keys. */
export const KEYS_CHANCE = 60

/** How many of what a cabin hides lie about in it. */
export const SECRET_COUNT = 4

const GIFT_LABEL = 'Get gifts for back home'

/** Whoever this is, it is always for the same five at home. */
export const GIFTS: Record<string, GiftsDef> = {
  mateGifts: {
    owner: 'mate',
    label: GIFT_LABEL,
    call: 'Wait. Gifts! I promised people gifts.',
    excuse: "I'll pay you back. I'm just not getting up for this.",
  },
  influencerGifts: {
    owner: 'influencer',
    label: GIFT_LABEL,
    call: 'I promised my real fans gifts. There are, like, three. The rest are bots.',
    excuse:
      "I'll pay. I'd go, but the gift shop lighting is literally so mean.",
  },
  buffeteerGifts: {
    owner: 'buffeteer',
    label: GIFT_LABEL,
    call: "I promised people gifts. The only room I've seen so far is the buffet.",
    excuse: "I'll pay. I'd go myself, but somebody said there'd be crab.",
  },
  quizzerGifts: {
    owner: 'quizzer',
    label: GIFT_LABEL,
    call: 'Question one. Who forgot the gifts for back home? The answer is me.',
    excuse: "I'll pay. I can't leave now. Somebody here is about to be wrong.",
  },
  birderGifts: {
    owner: 'birder',
    label: GIFT_LABEL,
    call: "I need gifts for back home. All I have is a feather, and I'm keeping it.",
    excuse: "I'll pay. I can't move right now. There's a gull on my foot.",
  },
}

/** What lies around on a ship. There is one thing of each quality. */
export const LYING_AROUND: Record<Use, readonly [ItemId, ItemId]> = {
  sticky: ['tape', 'glue'],
  metal: ['ladle', 'screwdriver'],
  soft: ['slipper', 'socks'],
  loud: ['whistle', 'maraca'],
  flat: ['brochure', 'photo'],
}

/** Who at home wants something of a quality. */
export const AT_HOME: Record<Use, string> = {
  sticky: 'my nephew',
  metal: 'my uncle',
  soft: 'my cat',
  loud: 'the neighbors',
  flat: 'my landlord',
}

/** Rooms where people lose things. They are open all day. */
export const PUBLIC_ROOMS: ReadonlySet<RoomKind> = new Set<RoomKind>([
  'buffet',
  'bar',
  'theatre',
  'muster',
  'medical',
  'restroom',
  'pool',
])

export const LOST: Record<string, LostDef> = {
  trumpet: {
    owner: 'band',
    item: 'trumpet',
    label: 'The missing trumpet',
    notice:
      'LOST: One trumpet. The band misses it more than the audience does.',
    call: "My trumpet is gone. We open with silence now. It's our best number.",
    ask: 'The trumpet was last seen {place}. So was I. We left separately.',
    thanks:
      "My trumpet! And my soup's still in it. Thank you, I haven't eaten all day.",
    instead:
      "That's not my trumpet, but it's loud. It gets my solo tonight. If the audience likes it better, please don't tell me.",
  },
  towel: {
    owner: 'rival',
    item: 'towel',
    label: 'Towel number four',
    notice: 'LOST: One towel, number 4 of 9. The owner is not taking it well.',
    call: 'My towel is gone! Number four of nine. It was saving a CHAIR.',
    ask: "My towel was last seen {place}. I can't go. I have eight others to think of.",
    thanks:
      "Number four! It's DAMP. Who was on it? No, don't tell me. Okay, tell me.",
    instead:
      "A chair, saved by something that isn't a towel? Is that allowed? It's GENIUS. The other towel people won't sleep tonight.",
  },
  wrench: {
    owner: 'chairman',
    item: 'wrench',
    label: 'The missing wrench',
    notice:
      'LOST: The wrench for the deck chairs. Until it is found, please sit down gently.',
    call: 'My wrench is gone. Without it, every chair out here is a mousetrap.',
    ask: 'I last had my wrench {place}. Nothing there was in a straight line. I had to leave.',
    thanks:
      'My wrench! One moment. There. Chair six has stopped wobbling. So have I.',
    instead:
      "That's not a wrench. But I can hit a bolt with it, and the bolt won't know the difference.",
  },
  captains: {
    owner: 'widow',
    item: 'keys',
    label: "Mrs. Pomfret-Hale's keys",
    notice:
      'LOST: Keys. Please bring them to Mrs. Pomfret-Hale. There is no need to look in her cabin first.',
    call: "I've lost my keys, dear. I had them before the soup. I've checked the soup.",
    ask: "I must have left my keys {place}, dear. Guest Relations wants $90 for a new set. For that, I'd expect a new door, too.",
    thanks:
      'There they are, dear. I was about to marry another captain, just for his keys.',
    instead:
      'These are new, dear. The old ones had a scratch. I was fond of that scratch.',
    secret: {
      props: 'portrait',
      text: "Four captains in gold frames. There's already a nail over the bed for the fifth.",
      mention: 'Mention the captains',
      hush: 'You saw nothing, dear. All you saw was this $60.',
    },
  },
  hats: {
    owner: 'expert',
    item: 'keys',
    label: "Doug's keys",
    notice:
      'LOST: Keys. The owner is not worried. He has been on 40 cruises and lost his keys on all of them.',
    call: "I didn't lose my keys. My keys lost me.",
    ask: "My keys were {place}. On my last ship, they'd be back on my pillow by now, with a mint.",
    thanks:
      "There they are. I knew where they were, of course. I wanted to see if you'd find them.",
    instead: "A copy? On a good ship, it'd be a copy of better keys.",
    secret: {
      props: 'hats',
      text: "Forty captain's hats, one for each cruise. Each has a name in it. None of them says Doug.",
      mention: 'Mention the hats',
      hush: 'Those hats were gifts. So is this $60. And we never met.',
    },
  },
  towels: {
    owner: 'lawyer',
    item: 'keys',
    label: "Ms. Strake's keys",
    notice: 'LOST: Keys. This notice is not an admission of anything.',
    call: "My keys are gone. I'm not saying stolen. I'm just saying 'gone' very slowly.",
    ask: "The keys were last seen {place}. That's not an accusation yet, just the first draft of one.",
    thanks:
      "You found them? Please don't tell anybody where. I was about to sue that place.",
    instead:
      "So there were copies of my keys. Thank you. That's three more lawsuits.",
    secret: {
      props: 'towels',
      text: 'Ship towels, stacked to the ceiling. Each one still has the form pinned to it: SIGN HERE FOR YOUR TOWEL. Nobody has.',
      mention: 'Mention the towels',
      hush: 'You were never in there. Neither were the towels. And this $60 was never mine.',
    },
  },
  notes: {
    owner: 'lost',
    item: 'keys',
    label: "Trudy's keys",
    notice: 'LOST: Keys. Also a cabin, a towel, and most of a week.',
    call: 'I lost my keys. To be fair, I lost the cabin first.',
    ask: "I had my keys {place}. Or I was {place} when I noticed I didn't have them.",
    thanks:
      "The tag has my real cabin number on it! I've been looking for 212 all week. No wonder I couldn't find it.",
    instead: "New keys! Do they come with a cabin? I'd love a cabin.",
    secret: {
      props: 'notes',
      text: "A note: GONE TO LOOK FOR TRUDY. There's one for every day, and they keep getting shorter.",
      mention: 'Mention the notes',
      hush: "Notes from my wife? In my cabin? That's the one place I never made it back to. Here's $60. I have to go find her.",
    },
  },
}

export const BROKEN: Record<string, BrokenDef> = {
  fountain: {
    prop: 'waterFountain',
    needs: 'sticky',
    label: 'Fix the water fountain',
    notice: 'OUT OF ORDER: One fountain. Please be thirsty elsewhere.',
    sign: 'OUT OF ORDER. The fountain is leaking. The sign is from last spring. So is the puddle.',
    hint: 'Something sticky would stop the leak.',
  },
  lifeboat: {
    prop: 'lifeboat',
    needs: 'metal',
    label: 'Fix the lifeboat',
    notice: 'OUT OF ORDER: One lifeboat. We would rather not say which one.',
    sign: "OUT OF ORDER. A bolt is missing. The plate says LAST INSPECTED, but there's no date.",
    hint: "Something metal would fit. It doesn't have to be a bolt.",
  },
  deckChair: {
    prop: 'deckChair',
    needs: 'soft',
    label: 'Fix the deck chair',
    notice: 'OUT OF ORDER: One deck chair. It has bitten before.',
    sign: 'OUT OF ORDER. It wobbles, it folds, and it bites.',
    hint: 'Something soft might calm it down.',
  },
  table: {
    prop: 'table',
    needs: 'flat',
    label: 'Fix the wobbly table',
    notice: 'OUT OF ORDER: One wobbly table. Please hold your soup.',
    sign: 'OUT OF ORDER. One leg is too short. The other three have been no help.',
    hint: 'Something flat under it would fix that.',
  },
}

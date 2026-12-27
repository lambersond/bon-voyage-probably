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
    excuse: 'I will pay you back. I will not get up.',
  },
  influencerGifts: {
    owner: 'influencer',
    label: GIFT_LABEL,
    call: 'I promised my followers gifts. There are five. One is a cat.',
    excuse: 'I will pay. I cannot be seen in a gift shop. I might like it.',
  },
  buffeteerGifts: {
    owner: 'buffeteer',
    label: GIFT_LABEL,
    call: 'I owe people gifts. I have seen one room of this ship. It is the one with the food.',
    excuse: 'I will pay. I would go myself, but somebody said crab.',
  },
  quizzerGifts: {
    owner: 'quizzer',
    label: GIFT_LABEL,
    call: 'Question one. Who forgot the gifts for back home? The answer is me.',
    excuse: 'I will pay. I cannot leave. Somebody here is about to be wrong.',
  },
  birderGifts: {
    owner: 'birder',
    label: GIFT_LABEL,
    call: 'I need gifts for back home. All I have is a feather. It is a loan.',
    excuse: 'I will pay. If I leave now, the gull will do it unseen.',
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
    notice: 'LOST: One trumpet. The audience is asked not to look too hard.',
    call: 'My trumpet is gone. We open with a silence now. It is our best number.',
    ask: 'The trumpet was last seen at {place}. So was I. We left separately.',
    thanks: 'My trumpet! There is soup in it. There was always soup in it.',
    instead:
      'The lobster takes the solo tonight. It has asked for a better contract.',
  },
  towel: {
    owner: 'rival',
    item: 'towel',
    label: 'Towel number four',
    notice: 'LOST: One towel, number 4 of 9. The owner is not taking it well.',
    call: 'My towel! Number four of nine. It was holding a CHAIR.',
    ask: 'My towel has been traced to {place}. I cannot go. I have eight others to think of.',
    thanks:
      'Number four! It is DAMP. Who was on it? No. Do not tell me. Tell me.',
    instead:
      'A pillow, holding a chair. Is that allowed? It is GENIUS. They will lie awake.',
  },
  wrench: {
    owner: 'chairman',
    item: 'wrench',
    label: 'The missing wrench',
    notice: 'LOST: One wrench. Until it is found, please sit down gently.',
    call: 'My wrench has gone. The chairs know. They are getting loose.',
    ask: 'I had my wrench at {place}. Nothing in there lines up with anything. I had to leave.',
    thanks: 'There. Chair six was about to speak up. It will not now.',
    instead:
      'A mug. I will bang it on things. It is not the same, but they will listen.',
  },
  captains: {
    owner: 'widow',
    item: 'keys',
    label: "Mrs. Pomfret-Hale's keys",
    notice: 'LOST: Keys. If found, please bring them. Also bring a cardigan.',
    call: 'My keys, dear. I had them before the soup.',
    ask: 'The keys were at {place}, dear. A new set is $90. They call it a door experience.',
    thanks: 'There they are, dear. I was about to marry another captain.',
    instead:
      'These are new. The old ones had a scratch, dear. I liked that scratch.',
    secret: {
      props: 'portrait',
      text: 'Four framed captains. There is a nail over the bed for a fifth.',
      mention: 'Mention the captains',
      hush: 'You saw nothing, dear. Here is $60. That, you saw.',
    },
  },
  hats: {
    owner: 'expert',
    item: 'keys',
    label: "Doug's keys",
    notice: 'LOST: Keys. The owner is fine. The owner has done this 40 times.',
    call: 'I have not lost my keys. My keys have lost me.',
    ask: 'My keys were at {place}, on the left as you come in from a better ship.',
    thanks:
      'You found them downwind? That is not how it is done. I will take them, though.',
    instead: 'A copy. On a good ship it would be a copy of better keys.',
    secret: {
      props: 'hats',
      text: "Forty captain's hats, one for each cruise. Each has a name in it. None of them says Doug.",
      mention: 'Mention the hats',
      hush: 'Those were gifts. This is a gift, too. It is $60 and we never met.',
    },
  },
  towels: {
    owner: 'lawyer',
    item: 'keys',
    label: "Ms. Strake's keys",
    notice: 'LOST: Keys. This notice is not an admission of anything.',
    call: 'My keys are gone. I am not saying stolen. I am saying it slowly.',
    ask: 'The keys were last seen at {place}. That is not an accusation. It is a draft.',
    thanks:
      'You found them. I must ask you not to say where. I was going to sue that room.',
    instead: 'So there were copies. Thank you. That is three more lawsuits.',
    secret: {
      props: 'towels',
      text: 'Ship towels, up to the ceiling. Each has a line for a signature. Nobody has signed.',
      mention: 'Mention the towels',
      hush: 'You were never there. Neither were they. This $60 was never here.',
    },
  },
  notes: {
    owner: 'lost',
    item: 'keys',
    label: "Trudy's keys",
    notice: 'LOST: Keys. Also a cabin, a towel, and most of a week.',
    call: 'I have lost my keys. To be fair, I lost the cabin first.',
    ask: 'I had my keys at {place}. Or I was at {place}, and had them somewhere else.',
    thanks:
      'So that is my cabin! The welcome letter says 212. That explains the people in 212.',
    instead: 'New keys! Do they come with a cabin? I would take a cabin.',
    secret: {
      props: 'notes',
      text: 'A note: GONE TO LOOK FOR TRUDY. There is one for each day, and they get shorter.',
      mention: 'Mention the notes',
      hush: 'Notes, from my wife? So they gave her the same map! Here is $60. I have to go and look.',
    },
  },
}

export const BROKEN: Record<string, BrokenDef> = {
  fountain: {
    prop: 'waterFountain',
    needs: 'sticky',
    label: 'Fix the water fountain',
    notice: 'OUT OF ORDER: One fountain. Please be thirsty elsewhere.',
    sign: 'OUT OF ORDER. It drips upward. The sign is dated last spring.',
    hint: 'Something sticky would stop it.',
  },
  lifeboat: {
    prop: 'lifeboat',
    needs: 'metal',
    label: 'Fix the lifeboat',
    notice: 'OUT OF ORDER: One lifeboat. Nobody needs to know which.',
    sign: 'OUT OF ORDER. A bolt is missing. The plate says LAST INSPECTED, and stops there.',
    hint: 'Something metal would fit. It would not have to be a bolt.',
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
    notice: 'OUT OF ORDER: One table. Please hold your soup.',
    sign: 'OUT OF ORDER. One leg is too short. The other three have been no help.',
    hint: 'Something flat would do.',
  },
}

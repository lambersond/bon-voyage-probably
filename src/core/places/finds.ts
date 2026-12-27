import { stat } from '../body'
import { LOCK_TEXT } from '../content/lock-text'
import {
  flag,
  narrate,
  open,
  setFlag,
  shortName,
  take,
  toast,
  type Ctx,
  type SceneFn,
} from '../context'
import { errandsOf } from '../favors'
import { hash } from '../rng'
import { RUDE } from './constants'
import { leave } from './offers'
import type { ItemId, Npc, Room, RoomKind } from '../types'

/** What is behind a door that somebody has picked, and what it does. */
interface Find {
  text: string
  health?: number
  water?: number
  /** Something to take along. */
  offer?: Offer
}

interface Offer {
  label: string
  hint: string
  /** The other answer. */
  no: string
  money?: number
  gets?: ItemId
  suspicion?: number
  toast: string
}

const CABINS: readonly Find[] = [
  {
    text: 'Chocolates, with a note: SAVE FOR LATER. There are eleven. You take four. It is later.',
    health: 5,
  },
  {
    text: 'A safe. The code is written on the door, for guests who forget it.',
    offer: {
      label: 'Open the safe',
      hint: '$25, +10 suspicion. It is not your $25',
      no: 'Leave it shut',
      money: 25,
      suspicion: 10,
      toast: 'There is a receipt with it: DEPOSIT FOR THE SAFE, $25.',
    },
  },
  {
    text: 'A notebook. THINGS THAT WERE INCLUDED, says the first page. The other pages are empty.',
  },
  {
    text: 'A drawer of tiny shampoos, sorted by deck. This person has a plan, and it ends in clean hair.',
  },
  {
    text: '$20 in a sock. A label on the sock says NOT HERE.',
    offer: {
      label: 'Take the $20',
      hint: '+10 suspicion. They count their socks',
      no: 'Agree with the sock',
      money: 20,
      suspicion: 10,
      toast: 'You put the sock back. It looks thinner now.',
    },
  },
  {
    text: 'A captain made of cardboard, for photos. It is the best talk that you have had with a captain.',
  },
  {
    text: 'A framed picture of this cabin hangs in this cabin. It is a better cabin.',
  },
]

/** What hangs in the first cabin of the crew that anybody opens. */
const SUIT: Find = {
  text: 'One bunk is made so well that nobody can have slept in it. In the locker hangs a boiler suit. It says TREVOR.',
  offer: {
    label: 'Borrow the suit',
    hint: 'Below deck 10 they notice you half as fast',
    no: 'Leave it for Trevor',
    gets: 'overalls',
    toast: 'It fits. You feel underpaid already.',
  },
}

const CREW_CABINS: readonly Find[] = [
  {
    text: 'Six books: HOW TO SMILE, parts one to six. Part one is worn out.',
  },
  {
    text: 'Cookies, in a tin marked PAINT. It was a good try. You eat two.',
    health: 6,
  },
  {
    text: 'A calendar. Every day on it says MONDAY. Somebody has crossed them all out.',
  },
  {
    text: 'Photos of guests asleep in deck chairs, with points for style. Somebody got a nine.',
  },
]

const STORES: readonly Find[] = [
  {
    text: 'A whole wall of paper umbrellas. So that is where the money goes.',
  },
  {
    text: 'Bottles of water, the good kind. The label says FOR THE INSPECTION. You inspect one.',
    water: 20,
  },
  {
    text: 'Lifeboat engines, still in the box. The box says SOME ASSEMBLY. It is a large box.',
  },
  {
    text: 'Welcome banners for another ship. The name has been corrected in pen.',
  },
]

const FINDS: Partial<Record<RoomKind, readonly Find[]>> = {
  cabin: CABINS,
  bunks: CREW_CABINS,
  stores: STORES,
}

/** For whoever has seen all there is to see in rooms of one kind. */
const NOTHING_NEW: Find = {
  text: 'Somebody has tidied up, and hidden the good things. People have started to talk about you.',
}

/** Said by whoever looks up from their desk. */
const BELL = '"We have a bell. It is right next to your fork."'

/** What lies there. It is something else behind every door of the day. */
function findAt(c: Ctx, kind: RoomKind, n: number): Find | undefined {
  const list = FINDS[kind]
  if (!list) return undefined
  if (kind === 'bunks' && n === 0) return SUIT
  const nth = kind === 'bunks' ? n - 1 : n
  const start = hash(`${c.s.seed}|finds|${kind}`)
  return nth < list.length ? list[(start + nth) % list.length] : NOTHING_NEW
}

/** They speak at once, before anybody comes with a file. */
function surprise(c: Ctx, { id, staff }: Npc) {
  narrate(
    c,
    `Click. It opens. ${shortName(c, id)} looks at the door, at you, and at the fork.`,
    staff ? BELL : '"This is not what it looks like. Is it?"',
  )
  if (staff) stat(c, 'suspicion', RUDE)
}

/** For whoever has just picked the lock, and stands in the door. */
export function openFind(c: Ctx, { id, kind }: Room) {
  const { npcs, props } = c.s.ship
  const host = npcs.find(n => n.roomId === id)
  if (host) return surprise(c, host)
  // What an errand is about is enough for one room.
  const isWanted = errandsOf(c.s).some(({ propId }) =>
    props.some(p => p.id === propId && p.roomId === id),
  )
  const n = flag(c, `found:${kind}`)
  const find = isWanted ? undefined : findAt(c, kind, n)
  if (!find) return narrate(c, LOCK_TEXT.open)
  setFlag(c, `found:${kind}`, n + 1)
  if (find.offer) return open(c, 'find', `${kind}:${n}`)
  if (find.health) stat(c, 'health', find.health)
  if (find.water) stat(c, 'hydration', find.water)
  narrate(c, LOCK_TEXT.open, find.text)
}

function accept(c: Ctx, { gets, money, suspicion, toast: text }: Offer) {
  if (money) stat(c, 'money', money)
  if (suspicion) stat(c, 'suspicion', suspicion)
  if (gets) take(c, gets)
  toast(c, text)
}

export const findScenes: Record<string, SceneFn> = {
  /** arg is "roomKind:number", for the so many doors of that kind before it. */
  find: (c, arg) => {
    const [kind, n] = arg.split(':')
    const { offer, text } = findAt(c, kind as RoomKind, Number(n))!
    const { hint, label, no } = offer!
    return {
      pages: [LOCK_TEXT.open, text],
      choices: [{ label, hint, run: q => accept(q, offer!) }, leave(no)],
    }
  },
}

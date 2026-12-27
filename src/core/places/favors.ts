import { stat } from '../body'
import { GUEST_RELATIONS } from '../constants'
import {
  ahead,
  flag,
  narrate,
  npcName,
  open,
  say,
  setFlag,
  unlock,
  type Ctx,
  type Favor,
  type SceneChoice,
  type SceneFn,
} from '../context'
import {
  AT_HOME,
  BROKEN,
  ERRANDS,
  errandsWith,
  fitting,
  GIFTS,
  giftsFor,
  isTheirs,
  LOST,
  repairOf,
  satisfy,
  wantedBy,
} from '../favors'
import { makePeace } from '../incidents'
import { inText, ITEMS } from '../items'
import { minute, pass } from '../minute'
import { spoilTheMood, wakeUp } from '../zombies'
import { busy, withLeave } from './offers'
import type { ItemId, Npc, Room } from '../types'

const REPAIR_MINUTES = 15

/** Dollars for what was lost, a repair, three gifts, and keeping a secret. */
const PAY = { lost: 30, repair: 15, gifts: 45, secret: 60 }

const THANKS =
  'They will say you should not have. They will be right. Thank you.'
const BUCKET = 'Put them next to the bucket. Not in the bucket.'

/** Said to whoever comes back with what was lost. */
const SURPRISE = 'Is that what I think it is?'

/** What a good word takes off the file, and what a threat puts into it. */
const GOOD_WORD = -12
const THREAT = 20

const listed = (words: string[]) =>
  words.length < 3
    ? words.join(' and ')
    : `${words.slice(0, -1).join(', ')}, and ${words.at(-1)}`

/** What somebody would like. Nobody says the same thing twice. */
export function wishPages(c: Ctx, npcId: string): string[] {
  const { s } = c
  const favor = wantedBy(s, npcId)!
  const isNew = !flag(c, `called:${favor.id}`) && !flag(c, `asked:${favor.id}`)
  const lost = LOST[favor.id]
  if (lost) {
    const { name } = s.ship.rooms.find(r => r.id === favor.roomId)!
    const isFound = s.bag.includes(lost.item)
    const next = isFound ? SURPRISE : lost.ask.replaceAll('{place}', name)
    return isNew ? [lost.call, next] : [next]
  }
  const people = favor.wants.flatMap(quality =>
    quality === 'key' ? [] : [`something ${quality} for ${AT_HOME[quality]}`],
  )
  const wish = `I need ${listed(people)}.`
  if (favor.isKnown) return [wish]
  const { call, excuse } = GIFTS[favor.id]!
  return [isNew ? `${call} ${excuse}` : excuse, wish]
}

/** The answers that hand something over to somebody who wants it. */
export function handOvers(c: Ctx, npcId: string): SceneChoice[] {
  const favor = wantedBy(c.s, npcId)
  if (!favor) return []
  return fitting(c.s, favor).map(item => ({
    label: `Give the ${inText(item)}`,
    hint: reasonFor(favor, item),
    run: q => give(q, favor, item),
  }))
}

function reasonFor({ id }: Favor, item: ItemId) {
  if (GIFTS[id]) return `It is ${ITEMS[item].quality}`
  return isTheirs(item, id)
    ? 'Just what they are missing'
    : 'Not theirs. It will do, but they will not pay for it'
}

function give(c: Ctx, favor: Favor, item: ItemId) {
  const isAll = satisfy(c, favor, item)
  // Any feud with them is about a towel.
  if (favor.id === 'towel' && isTheirs(item, favor.id)) makePeace(c)
  const gifts = GIFTS[favor.id]
  if (!gifts) return thank(c, favor, item)
  const { owner } = gifts
  const pages = [ITEMS[item].gift!]
  if (isAll) {
    stat(c, 'money', PAY.gifts)
    const isIll = owner === 'mate' && flag(c, 'mateSick')
    pages.push(`Here is $${PAY.gifts}. ${isIll ? BUCKET : THANKS}`)
  }
  say(c, npcName(c, owner), ...pages)
  if (giftsFor(c.s, owner).length > 0) open(c, 'npc', `${owner}:wish`)
}

const thank = (c: Ctx, { id }: Favor, item: ItemId) =>
  open(c, 'owed', `${id}:${item}`)

/** Whoever gets what they asked for remembers what it cost, and is well. */
export function wakeWith(c: Ctx, npc: Npc, item: ItemId) {
  minute(c)
  if (c.s.result) return
  const isGift = giftsFor(c.s, npc.id).includes(item)
  const [errand] = isGift ? [] : errandsWith(c.s, npc.id)
  wakeUp(
    c,
    npc,
    errand
      ? ERRANDS[errand.id]!.wake!
      : `They look at the ${inText(item)}. They remember the price. They are well.`,
  )
  if (c.s.result) return
  if (errand) open(c, 'errand', errand.id)
  else give(c, wantedBy(c.s, npc.id)!, item)
  spoilTheMood(c)
}

/** Nobody is in. That is the point. From the doorway all of it can be seen. */
export function openCabin(c: Ctx, room: Room, { id }: Favor) {
  unlock(c, r => r.id === room.id)
  c.s.player = { ...c.s.player, ...ahead(c) }
  setFlag(c, `secret:${id}`)
  narrate(
    c,
    `${room.name}. It opens. Nobody is looking.`,
    LOST[id]!.secret!.text,
  )
}

function repair(c: Ctx, favor: Favor, item: ItemId) {
  pass(c, REPAIR_MINUTES)
  if (c.s.result) return
  const { ship } = c.s
  const props = ship.props.map(p =>
    p.isBroken ? { ...p, isBroken: undefined } : p,
  )
  c.s.ship = { ...ship, props }
  c.ev.push({ t: 'shipChanged' })
  satisfy(c, favor, item)
  narrate(c, ITEMS[item].repair!)
  thank(c, favor, item)
}

/** Who says what, once a favor is done. */
function thanksFor(c: Ctx, id: string, item: ItemId) {
  const lost = LOST[id]
  if (lost) {
    const isReal = isTheirs(item, id)
    return {
      speaker: npcName(c, lost.owner),
      pages: [isReal ? lost.thanks : lost.instead],
      pay: isReal ? PAY.lost : 0,
    }
  }
  return {
    speaker: GUEST_RELATIONS,
    pages: [
      'You repaired it? Guests are not insured to repair things. Guests are not insured.',
    ],
    pay: PAY.repair,
  }
}

/** For whoever has seen what is behind the door. */
function threats(c: Ctx, id: string): SceneChoice[] {
  const secret = LOST[id]?.secret
  if (!secret || !flag(c, `secret:${id}`)) return []
  return [
    {
      label: secret.mention,
      hint: `$${PAY.secret}, +${THREAT} suspicion. They will remember you`,
      run: q => {
        stat(q, 'money', PAY.secret)
        stat(q, 'suspicion', THREAT)
        setFlag(q, `secret:${id}`, 0)
        say(q, npcName(q, LOST[id]!.owner), secret.hush)
      },
    },
  ]
}

export const favorScenes: Record<string, SceneFn> = {
  /** What is out of order. There is one such thing aboard. */
  broken: c => {
    const favor = repairOf(c.s)
    const { hint, sign } = BROKEN[favor.id]!
    const uses = fitting(c.s, favor).map((item): SceneChoice => ({
      label: `Use the ${inText(item)}`,
      hint: `${REPAIR_MINUTES} minutes. It will have to stay there`,
      disabled: busy(c),
      run: q => repair(q, favor, item),
    }))
    return { pages: [sign, hint], choices: withLeave(uses) }
  },

  /** arg is "favorId:itemId", for what is back, or works again. */
  owed: (c, arg) => {
    const [id = '', item] = arg.split(':')
    const { speaker, pages, pay } = thanksFor(c, id, item as ItemId)
    const isRepair = BROKEN[id] !== undefined
    const cash: SceneChoice = {
      label: isRepair ? `Send a bill for $${pay}` : `Take the $${pay}`,
      run: q => stat(q, 'money', pay),
    }
    return {
      speaker,
      pages,
      choices: [
        ...(pay > 0 ? [cash] : []),
        {
          label: isRepair ? 'Say a steward did it' : 'Say it was nothing',
          hint: `${GOOD_WORD} suspicion. Word gets around`,
          run: q => {
            stat(q, 'suspicion', GOOD_WORD)
            if (isRepair) setFlag(q, 'credited')
          },
        },
        ...threats(c, id),
      ],
    }
  },
}

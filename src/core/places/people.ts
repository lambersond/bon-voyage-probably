import { stat } from '../body'
import { CREW_ROOMS, LAST_GUEST_DECK } from '../constants'
import { LINES } from '../content'
import {
  carries,
  flag,
  npcName,
  say,
  setFlag,
  take,
  toast,
  unlock,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { makePeace, rearrange } from '../incidents'
import { pass } from '../minute'
import { meals, reviews } from './below'
import { secondThoughts } from './errands'
import { handOvers, wishPages } from './favors'
import { barMenu } from './food'
import { forks } from './locks'
import { doctorMenu } from './medical'
import { busy, leave, offers } from './offers'
import { shopMenu } from './shop'
import type { Npc } from '../types'

/**
 * What a tip takes off suspicion: the first one that somebody gets in a day,
 * and the next ones.
 */
const THANKS = [
  { worth: 12, hint: '$10. -12 suspicion' },
  { worth: 6, hint: '$10. -6 suspicion. The second tip does less' },
  { worth: 3, hint: '$10. -3 suspicion. The third tip does even less' },
] as const

function tips(c: Ctx, { id }: Npc, thanks: string): SceneChoice[] {
  if (c.s.stats.money < 10) return []
  const given = `tipped:${id}`
  const next = THANKS[flag(c, given)]
  return [
    {
      label: 'Leave a tip',
      hint: next?.hint ?? "You've been thanked enough for one day",
      disabled: !next,
      run: q => {
        setFlag(q, given, flag(q, given) + 1)
        stat(q, 'money', -10)
        stat(q, 'suspicion', -next!.worth)
        toast(q, thanks)
      },
    },
  ]
}

const stickers = (c: Ctx): SceneChoice[] =>
  carries(c, 'sticker')
    ? []
    : [
        {
          label: 'Ask for a visitor sticker',
          hint: '10 minutes. Opens crew doors here, halves suspicion below deck',
          disabled: busy(c),
          run: q => {
            pass(q, 10)
            take(q, 'sticker')
            unlock(q, r => CREW_ROOMS.has(r.kind))
            say(
              q,
              npcName(q, 'muster'),
              "Here's your sticker. It says HELLO I AM ALLOWED. Don't peel it off.",
              `It's good down to deck ${LAST_GUEST_DECK}. Below that, you're only half allowed.`,
            )
          },
        },
      ]

const corrections = (c: Ctx): SceneChoice[] =>
  flag(c, 'formed') || c.s.stats.suspicion < 10
    ? []
    : [
        {
          label: 'Ask to correct your file',
          hint: '25 minutes. Suspicion goes down. Only works once',
          disabled: busy(c),
          run: q => {
            setFlag(q, 'formed')
            pass(q, 25)
            stat(q, 'suspicion', -30)
            say(
              q,
              npcName(q, 'security'),
              'We\'ve changed "menace" to "guest" in your file. In pencil.',
            )
          },
        },
      ]

const chairMoving = (c: Ctx, npc: Npc): SceneChoice[] => [
  {
    label: 'Help move a chair',
    hint: "15 minutes. It won't change anything",
    disabled: busy(c),
    run: q => {
      pass(q, 15)
      if (q.s.result) return
      rearrange(q)
      say(q, npc.name, 'Much better. Can you feel the difference? No? I can.')
    },
  },
]

function peaceOfferings(c: Ctx, npc: Npc): SceneChoice[] {
  if (!flag(c, 'rival')) return []
  const poor = c.s.stats.money < 15
  return [
    {
      label: 'Buy them a drink',
      hint: poor ? 'You need $15' : '$15. Ends the feud',
      disabled: poor,
      run: q => {
        stat(q, 'money', -15)
        makePeace(q)
        say(
          q,
          npc.name,
          'Apology accepted. You may look at my towel. From there.',
        )
      },
    },
  ]
}

/** What people do besides talking. Staff also offer the goals of the room. */
function services(c: Ctx, npc: Npc): SceneChoice[] {
  switch (npc.id) {
    case 'bartender': {
      return [...barMenu(c), ...tips(c, npc, 'The jar says thank you.')]
    }
    case 'clerk': {
      return shopMenu(c)
    }
    case 'doctor': {
      return [...offers(c, 'staff'), ...doctorMenu(c)]
    }
    case 'steward': {
      return [
        ...offers(c, 'staff'),
        ...tips(c, npc, 'The steward has already forgotten your face.'),
      ]
    }
    case 'muster': {
      return [...offers(c, 'staff'), ...stickers(c)]
    }
    case 'security': {
      return [...offers(c, 'staff'), ...corrections(c)]
    }
    case 'messcook': {
      return [
        ...meals(c),
        ...forks(c, 'Ask for a bent fork', q =>
          say(
            q,
            npc.name,
            "It's for a door, right? Take this one. It's done this before.",
          ),
        ),
      ]
    }
    case 'launderer': {
      return reviews(c)
    }
    case 'chairman': {
      return chairMoving(c, npc)
    }
    case 'rival': {
      return peaceOfferings(c, npc)
    }
    default: {
      return npc.staff ? offers(c, 'staff') : []
    }
  }
}

function lineOf(id: string, line: string) {
  const text = LINES[id]?.[Number(line)]?.text ?? '...'
  return typeof text === 'string' ? [text] : [...text]
}

export const peopleScenes: Record<string, SceneFn> = {
  /** arg is "npcId:line", or "npcId:wish" for what they would like. */
  npc: (c, arg) => {
    const [id = '', line = '0'] = arg.split(':')
    const npc = c.s.ship.npcs.find(n => n.id === id)!
    const choices = [
      ...handOvers(c, id),
      ...secondThoughts(c, id),
      ...services(c, npc),
    ]
    return {
      speaker: npc.name,
      pages: line === 'wish' ? wishPages(c, id) : lineOf(id, line),
      choices: choices.length > 0 ? [...choices, leave('Goodbye')] : [],
    }
  },
}

import { stat } from '../body'
import { CREW_ONLY } from '../constants'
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
import { handOvers, wishPages } from './favors'
import { barMenu } from './food'
import { doctorMenu } from './medical'
import { busy, leave, offers } from './offers'
import { shopMenu } from './shop'
import type { Npc } from '../types'

const tips = (c: Ctx, thanks: string): SceneChoice[] =>
  c.s.stats.money < 10
    ? []
    : [
        {
          label: 'Leave a tip',
          hint: '$10. The crew thinks better of you',
          run: q => {
            stat(q, 'money', -10)
            stat(q, 'suspicion', -12)
            toast(q, thanks)
          },
        },
      ]

const stickers = (c: Ctx): SceneChoice[] =>
  carries(c, 'sticker')
    ? []
    : [
        {
          label: 'Ask for a visitor sticker',
          hint: '10 minutes. Opens CREW ONLY doors, and nobody minds',
          disabled: busy(c),
          run: q => {
            pass(q, 10)
            take(q, 'sticker')
            unlock(q, r => CREW_ONLY.has(r.kind))
            say(
              q,
              npcName(q, 'muster'),
              'It says HELLO I AM ALLOWED. Do not peel it.',
              'Crew doors will open for you now. Try not to enjoy it.',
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
          hint: '25 minutes. Suspicion goes down. Once only',
          disabled: busy(c),
          run: q => {
            setFlag(q, 'formed')
            pass(q, 25)
            stat(q, 'suspicion', -30)
            say(
              q,
              npcName(q, 'security'),
              'We have changed "menace" to "guest." Same font.',
            )
          },
        },
      ]

const chairMoving = (c: Ctx, npc: Npc): SceneChoice[] => [
  {
    label: 'Help move a chair',
    hint: '15 minutes. It will not change anything',
    disabled: busy(c),
    run: q => {
      pass(q, 15)
      if (q.s.result) return
      rearrange(q)
      say(q, npc.name, 'Better. Do you feel that? No? I do.')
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
        say(q, npc.name, 'Accepted. You may look at the towel.')
      },
    },
  ]
}

/** What people do besides talking. Staff also offer the goals of the room. */
function services(c: Ctx, npc: Npc): SceneChoice[] {
  switch (npc.id) {
    case 'bartender': {
      return [...barMenu(c), ...tips(c, 'The jar says thank you.')]
    }
    case 'clerk': {
      return shopMenu(c)
    }
    case 'doctor': {
      return [...offers(c, 'staff'), ...doctorMenu(c)]
    }
    case 'steward': {
      return [...offers(c, 'staff'), ...tips(c, 'Your face is forgotten.')]
    }
    case 'muster': {
      return [...offers(c, 'staff'), ...stickers(c)]
    }
    case 'security': {
      return [...offers(c, 'staff'), ...corrections(c)]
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
    const choices = [...handOvers(c, id), ...services(c, npc)]
    return {
      speaker: npc.name,
      pages: line === 'wish' ? wishPages(c, id) : lineOf(id, line),
      choices: choices.length > 0 ? [...choices, leave('Goodbye')] : [],
    }
  },
}

import { stat } from '../body'
import { POCKET_TEXT, POCKETS } from '../content/pocket-text'
import {
  chance,
  flag,
  has,
  inEarshot,
  narrate,
  npcName,
  open,
  say,
  setFlag,
  shortName,
  sysOf,
  take,
  type Ctx,
  type SceneFn,
} from '../context'
import { wishSign } from '../favors'
import { STEP } from '../grid'
import { isZombie } from '../undead'
import { leave } from './offers'
import { comeClose, talk } from './talk'
import type { GameState, Npc } from '../types'

/** What it costs to be caught: money for a good answer, or suspicion. */
const EXCUSE = 10
const CAUGHT = 15

/** Whoever shares the cabin does not mind, and can be tried again. */
const isPractice = (id: string) => id === 'mate'

/**
 * Whether the player stands right behind somebody who does not expect it. The
 * first talk is only a talk, whoever wants something looks out for them, and
 * nobody has a hand free in an emergency.
 */
export function canSneakUp(s: GameState, npc: Npc) {
  const { flags, met } = sysOf(s)
  return (
    !s.urgent &&
    npc.facing === s.player.facing &&
    met.includes(npc.id) &&
    !flags[`picked:${npc.id}`] &&
    !isZombie(npc) &&
    !wishSign(s, npc)
  )
}

/** Goes up to somebody: for a talk, or with a look at their pocket first. */
export const goUpTo = (c: Ctx, npc: Npc) =>
  canSneakUp(c.s, npc) ? open(c, 'pocket', npc.id) : talk(c, npc)

/** Whether somebody has the player before them, or beside them. */
function isLooking({ x, y, facing }: Npc, { player }: GameState) {
  const [dx, dy] = STEP[facing]
  return (player.x - x) * dx + (player.y - y) * dy >= 0
}

const witnessTo = (c: Ctx, id: string) =>
  c.s.ship.npcs.find(
    npc =>
      npc.id !== id &&
      !isZombie(npc) &&
      inEarshot(c, npc.id) &&
      isLooking(npc, c.s),
  )

/** How likely it is to work right now, and what speaks for it or against it. */
function oddsOf(c: Ctx, id: string) {
  const easy = { percent: 90, words: 'Nine times out of ten' }
  if (has(c, 'dark')) return { ...easy, news: POCKET_TEXT.dark }
  if (flag(c, 'lesson')) return { ...easy, news: POCKET_TEXT.lesson }
  const witness = witnessTo(c, id)
  if (!witness) return { percent: 75, words: 'Three times out of four' }
  const news = POCKET_TEXT.witness.replace('{name}', shortName(c, witness.id))
  return { percent: 50, words: 'Half the time', news }
}

function priceOf(c: Ctx, id: string) {
  if (isPractice(id)) return 'it costs nothing'
  const suspicion = `+${CAUGHT} suspicion`
  return c.s.stats.money < EXCUSE ? suspicion : `$${EXCUSE} or ${suspicion}`
}

function reachInto(c: Ctx, npc: Npc) {
  const { percent } = oddsOf(c, npc.id)
  if (!comeClose(c, npc)) return
  if (!chance(c, percent)) return getCaught(c, npc)
  setFlag(c, `picked:${npc.id}`)
  setFlag(c, 'pockets', flag(c, 'pockets') + 1)
  const { text, money, suspicion, health, gets, isLesson } = POCKETS[npc.id]!
  if (money) stat(c, 'money', money)
  if (suspicion) stat(c, 'suspicion', suspicion)
  if (health) stat(c, 'health', health)
  if (gets) take(c, gets)
  if (isLesson) setFlag(c, 'lesson')
  narrate(c, text)
}

function getCaught(c: Ctx, { id, name }: Npc) {
  c.ev.push({ t: 'spoke', npcId: id })
  if (isPractice(id)) return say(c, name, POCKET_TEXT.mate)
  setFlag(c, `picked:${id}`)
  setFlag(c, 'caught')
  open(c, 'caught', id)
}

export const pocketScenes: Record<string, SceneFn> = {
  /** arg is the id of whoever it belongs to. */
  pocket: (c, id) => {
    const npc = c.s.ship.npcs.find(n => n.id === id)!
    const { words, news } = oddsOf(c, id)
    const page = POCKET_TEXT.back.replace('{name}', shortName(c, id))
    return {
      pages: [news ? `${page} ${news}` : page],
      choices: [
        {
          label: 'Say hello',
          hint: 'Like a normal person',
          run: q => talk(q, npc),
        },
        {
          label: 'Reach into their pocket',
          hint: `${words} it works. If not, ${priceOf(c, id)}`,
          run: q => reachInto(q, npc),
        },
        leave('Leave them alone'),
      ],
    }
  },

  /** arg is the id of whoever has noticed. */
  caught: (c, id) => {
    const isPoor = c.s.stats.money < EXCUSE
    const price = isPoor ? `You need $${EXCUSE}` : `$${EXCUSE}`
    return {
      pages: [POCKET_TEXT.caught.replace('{name}', shortName(c, id))],
      choices: [
        {
          label: `Say you were putting $${EXCUSE} in`,
          hint: `${price}. They'll check, so it has to be true`,
          disabled: isPoor,
          run: q => {
            stat(q, 'money', -EXCUSE)
            say(q, npcName(q, id), POCKET_TEXT.paid)
          },
        },
        {
          label: 'Say you were looking for your pocket',
          hint: `+${CAUGHT} suspicion. It's the best you can do`,
          run: q => {
            stat(q, 'suspicion', CAUGHT)
            say(q, npcName(q, id), POCKET_TEXT.noted)
          },
        },
      ],
    }
  },
}

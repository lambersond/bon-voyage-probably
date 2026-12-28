import { stat } from '../body'
import { LOCK_TEXT, PINS } from '../content/lock-text'
import {
  ahead,
  carries,
  chance,
  flag,
  has,
  narrate,
  open,
  part,
  setFlag,
  take,
  unlock,
  type Ctx,
  type SceneChoice,
  type SceneFn,
} from '../context'
import { minute, passUnseen, watchAt } from '../minute'
import { hash } from '../rng'
import { NOISE, PIN_COUNT, SAFE } from './constants'
import { openCabin } from './favors'
import { openFind } from './finds'
import { busy, leave } from './offers'

/** What it adds to suspicion to be seen at it. */
const SEEN = 15

/** Somebody comes along at one lock in so many. */
const ONE_IN = 4

/** Minutes for the plan on the wall, until they are gone. */
const PLAN_MINUTES = 10

/** Where somebody is who has come along: still about, or gone by. */
const ABOUT = 1
const GONE = 2

/** Dollars in the player's own safe. */
const SAVINGS = 20

const hashOf = ({ s }: Ctx, ...words: (string | number)[]) =>
  hash([s.seed, ...words].join('|'))

/** Takes a new fork, which is good for a few mistakes. */
export function takeFork(c: Ctx) {
  take(c, 'fork')
  setFlag(c, 'bends', 0)
  // From now on nobody has to explain what a keyhole is for.
  setFlag(c, 'keyhole')
}

/** For whoever has none. Nobody counts them. */
export const forks = (
  c: Ctx,
  label: string,
  run: (c: Ctx) => void,
  hint = 'It would fit a keyhole',
): SceneChoice[] =>
  carries(c, 'fork')
    ? []
    : [
        {
          label,
          hint,
          run: q => {
            takeFork(q)
            run(q)
          },
        },
      ]

/** Which answer moves the next pin, and what it is like. It never changes. */
function pinOf(c: Ctx, roomId: string, n: number) {
  const drawn = hashOf(c, 'pin', roomId, n)
  const kind = drawn % PINS.length
  const { clues } = PINS[kind]!
  return { kind, clue: clues[Math.floor(drawn / PINS.length) % clues.length]! }
}

/** Nobody minds the noise in the dark, or where everybody knows the player. */
export const isUnheard = (c: Ctx, roomId: string) =>
  roomId === SAFE ||
  has(c, 'dark') ||
  watchAt(c.s, c.s.player).blind === 'friends'

/** Whether somebody comes by before the last pin. Once for each lock. */
const hasVisitor = (c: Ctx, roomId: string) =>
  hashOf(c, 'steps', roomId) % ONE_IN === 0 &&
  flag(c, `steps:${roomId}`) !== GONE &&
  !isUnheard(c, roomId)

export const isSafeOpen = (c: Ctx) => flag(c, `pin:${SAFE}`) >= PIN_COUNT

/** What is left to do at a lock, and how long that takes. */
export function pinsLeft(c: Ctx, roomId: string) {
  const left = PIN_COUNT - flag(c, `pin:${roomId}`)
  return left === 1 ? '1 pin, a minute' : `${left} pins, a minute each`
}

/** Goes on with a lock where the last try has stopped. */
export const tryLock = (c: Ctx, roomId: string) =>
  open(
    c,
    flag(c, `steps:${roomId}`) === ABOUT && hasVisitor(c, roomId)
      ? 'steps'
      : 'lock',
    roomId,
  )

/** At the first lock, what each answer is for. Later, what a mistake costs. */
function hintFor(c: Ctx, roomId: string, lesson: string) {
  if (!flag(c, 'opened')) return lesson
  return isUnheard(c, roomId)
    ? '1 minute. Nobody minds the noise here'
    : `1 minute. If it's wrong: +${NOISE} suspicion`
}

/** A minute at the lock. False if there is no player left to go on. */
function takesMinute(c: Ctx) {
  minute(c)
  return !c.s.result
}

function push(c: Ctx, roomId: string, kind: number) {
  if (!takesMinute(c)) return
  const done = `pin:${roomId}`
  const n = flag(c, done)
  if (kind !== pinOf(c, roomId, n).kind) return slip(c, roomId)
  setFlag(c, done, n + 1)
  if (n + 1 === PIN_COUNT) return enter(c, roomId)
  if (hasVisitor(c, roomId)) return open(c, 'steps', roomId)
  open(c, 'lock', `${roomId}:Click.`)
}

/** The wrong answer. A fork takes two of them, and gives up at the third. */
function slip(c: Ctx, roomId: string) {
  if (roomId === SAFE) {
    narrate(c, LOCK_TEXT.alone)
    return open(c, 'lock', roomId)
  }
  if (!isUnheard(c, roomId)) stat(c, 'suspicion', NOISE)
  const bends = flag(c, 'bends') + 1
  setFlag(c, 'bends', bends)
  const scrape = LOCK_TEXT.scrapes[bends - 1]
  if (scrape) {
    narrate(c, scrape)
    return open(c, 'lock', roomId)
  }
  part(c, 'fork')
  narrate(c, LOCK_TEXT.broken)
}

/** The player stands in the door. From there all of the room can be seen. */
function enter(c: Ctx, roomId: string) {
  setFlag(c, 'opened', flag(c, 'opened') + 1)
  if (roomId === SAFE) {
    stat(c, 'money', SAVINGS)
    return narrate(c, LOCK_TEXT.safe)
  }
  const room = c.s.ship.rooms.find(r => r.id === roomId)!
  const favor = c.y.favors.find(f => f.cabinId === roomId)
  if (favor) return openCabin(c, room, favor)
  unlock(c, r => r.id === roomId)
  c.s.player = { ...c.s.player, ...ahead(c) }
  openFind(c, room)
}

export const lockScenes: Record<string, SceneFn> = {
  /** arg is "roomId:news", for what has come of the last try. */
  lock: (c, arg) => {
    const [roomId = '', news] = arg.split(':')
    const n = flag(c, `pin:${roomId}`)
    const pin = `Pin ${n + 1} of ${PIN_COUNT}. ${pinOf(c, roomId, n).clue}`
    return {
      pages: [news ? `${news} ${pin}` : pin],
      choices: [
        ...PINS.map(({ answer, hint }, kind) => ({
          label: answer,
          hint: hintFor(c, roomId, hint),
          run: (q: Ctx) => push(q, roomId, kind),
        })),
        leave('Put the fork away'),
      ],
    }
  },

  /** arg is the id of the room. */
  steps: (c, roomId) => ({
    pages: [flag(c, `steps:${roomId}`) ? LOCK_TEXT.again : LOCK_TEXT.steps],
    choices: [
      {
        label: 'Read the fire plan',
        hint: `${PLAN_MINUTES} minutes. Nobody bothers a guest who's reading`,
        disabled: busy(c),
        run: q => {
          setFlag(q, `steps:${roomId}`, GONE)
          passUnseen(q, PLAN_MINUTES)
          narrate(q, LOCK_TEXT.plan)
          open(q, 'lock', roomId)
        },
      },
      {
        label: 'Keep going',
        hint: `Half the time they walk by. If not, +${SEEN} suspicion`,
        run: q => {
          setFlag(q, `steps:${roomId}`, GONE)
          const isSeen = chance(q, 50)
          if (isSeen) stat(q, 'suspicion', SEEN)
          narrate(q, isSeen ? LOCK_TEXT.asked : LOCK_TEXT.ignored)
          open(q, 'lock', roomId)
        },
      },
      {
        label: 'Put the fork away',
        hint: 'You keep your progress. The whistler stays around, too',
        run: q => setFlag(q, `steps:${roomId}`, ABOUT),
      },
    ],
  }),
}

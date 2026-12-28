import { award, flag, later, setFlag, toast, type Ctx } from '../context'
import { makeRng } from '../rng'
import { DAY_START, formatClock } from '../time'
import { BILLS, GOAL_COUNT, GOALS, LAPS, PAIRS } from './constants'
import type {
  GameState,
  GoalView,
  PastimeId,
  PastimeView,
  Ship,
} from '../types'
import type { GoalDef } from './types'

export const defOf = (id: string) =>
  id === BILLS.id ? BILLS : GOALS.find(g => g.id === id)!

export function drawGoals(seed: string, ship: Ship): GoalView[] {
  const r = makeRng(`${seed}|goals`)
  const pairs = r.shuffle(PAIRS).slice(0, r.chance(60) ? 2 : 1)
  const drawn = pairs.flat()
  const barred = new Set<string>()
  // One goal that is open from the start, so the first minute has a purpose.
  const others = [r.pick(GOALS.filter(g => g.from <= DAY_START)).id]
  for (const g of r.shuffle(GOALS)) {
    if (others.length >= GOAL_COUNT - drawn.length) break
    if (drawn.includes(g.id) || others.includes(g.id)) continue
    if (barred.has(g.id)) continue
    const rivals = PAIRS.find(p => p.includes(g.id))
    if (rivals) for (const id of rivals) barred.add(id)
    others.push(g.id)
  }
  return GOALS.filter(g => drawn.includes(g.id) || others.includes(g.id)).map(
    g => ({
      id: g.id,
      label: g.label,
      hint: `${placeOf(g, ship)}, ${timeOf(g)}`,
      status: 'open',
      opensAt: Math.max(g.from, DAY_START),
      points: g.points,
    }),
  )
}

function placeOf(g: GoalDef, { npcs, rooms }: Ship) {
  const room = rooms.find(q => q.kind === g.room)
  const place = g.where ?? room?.name ?? g.room
  if (!room?.locked) return place
  const officer = npcs.find(n => n.id === 'muster')!
  return `${place}, with a visitor sticker from ${officer.name}`
}

const timeOf = (g: GoalDef) =>
  g.from > DAY_START
    ? `${formatClock(g.from)} to ${formatClock(g.by)}`
    : `by ${formatClock(g.by)}`

const goalOpen = (c: Ctx, id: string) =>
  c.s.goals.some(g => g.id === id && g.status === 'open')

export function finishGoal(c: Ctx, id: string, done = true) {
  if (!goalOpen(c, id) || c.s.result) return
  c.s.goals = c.s.goals.map(g =>
    g.id === id ? { ...g, status: done ? 'done' : 'missed' } : g,
  )
  c.ev.push({ t: 'goal', id, done })
  toast(c, `${done ? 'Done' : 'Missed'}: ${defOf(id).label}`)
}

export function expireGoals(c: Ctx) {
  for (const g of c.s.goals) {
    if (
      g.status === 'open' &&
      c.s.clock > lastMinuteOf(c, defOf(g.id)) &&
      !flag(c, `doing:${g.id}`)
    ) {
      finishGoal(c, g.id, false)
    }
  }
}

/** The open goal that is over first, if that is in less than so many minutes. */
export const nextToEnd = ({ clock, goals }: GameState, minutes: number) =>
  goals
    .filter(g => g.status === 'open')
    .map(({ id, label }) => ({ label, by: defOf(id).by }))
    .filter(({ by }) => by - clock > 1 && by - clock < minutes)
    .toSorted((a, b) => a.by - b.by)[0]

/** Whoever has settled down in time may take the rest of their time. */
const lastMinuteOf = (c: Ctx, { id, by }: GoalDef) =>
  by + flag(c, `rested:${id}`)

/** The open goal that a pastime is for, if any. */
const openGoalOf = (c: Ctx, id: PastimeId) =>
  GOALS.find(g => g.pastime?.id === id && goalOpen(c, g.id))

/** The same, once it counts. */
const goalOf = (c: Ctx, id: PastimeId) => {
  const g = openGoalOf(c, id)
  return g && c.s.clock >= g.from ? g : undefined
}

/** Says once when a pastime starts to count, to whoever is too early. */
export function warnEarly(c: Ctx, id: PastimeId) {
  const g = openGoalOf(c, id)
  if (!g || c.s.clock >= g.from || flag(c, `early:${id}`)) return
  setFlag(c, `early:${id}`)
  toast(
    c,
    `Too early. This won't count toward your list before ${formatClock(g.from)}.`,
  )
}

/** How far along the goal of a pastime is. */
export function restingGoal(c: Ctx, id: PastimeId): PastimeView['goal'] {
  const g = goalOf(c, id)
  return g && { done: flag(c, `rested:${g.id}`), of: g.pastime!.minutes }
}

/** Counts one minute of a pastime. The last one ends it. */
export function countRest(c: Ctx, id: PastimeId) {
  const g = goalOf(c, id)
  if (!g) return
  const done = flag(c, `rested:${g.id}`) + 1
  setFlag(c, `rested:${g.id}`, done)
  if (done < g.pastime!.minutes) return
  c.s.pastime = undefined
  finishGoal(c, g.id)
  later(c, { text: { pages: g.pastime!.text } })
}

export function countPeople(c: Ctx, npcId: string) {
  if (c.y.met.includes(npcId)) return
  c.y.met = [...c.y.met, npcId]
  const met = c.s.ship.npcs.filter(n => c.y.met.includes(n.id))
  if (met.filter(n => !n.staff).length >= 6) finishGoal(c, 'gossip')
  if (met.filter(n => n.staff).length >= 6) finishGoal(c, 'crew')
  if (met.length >= 15) award(c, 'mingler')
}

/** Puts what comes with the zombies at the top of the list. */
export function addBills(c: Ctx) {
  const { id, points } = BILLS
  const goal: GoalView = {
    id,
    label: 'Find a cure for satisfied guests',
    hint: 'Ask the bartender',
    status: 'open',
    opensAt: c.s.clock,
    points,
  }
  c.s.goals = [goal, ...c.s.goals]
  toast(c, `New on your list: ${goal.label}.`)
}

/** Now the player knows what helps, and carries it around. */
export function openBills(c: Ctx) {
  const { id, label } = BILLS
  const hint = 'Walk right up to every satisfied guest'
  c.s.goals = c.s.goals.map(g => (g.id === id ? { ...g, label, hint } : g))
  toast(c, `Now on your list: ${label}.`)
}

export function countLap(c: Ctx) {
  if (!goalOpen(c, 'laps')) return
  setFlag(c, 'laps', flag(c, 'laps') + 1)
  if (flag(c, 'laps') === LAPS / 2)
    toast(
      c,
      "You're halfway done with your walk on deck. The view hasn't changed.",
    )
  if (flag(c, 'laps') >= LAPS) finishGoal(c, 'laps')
}

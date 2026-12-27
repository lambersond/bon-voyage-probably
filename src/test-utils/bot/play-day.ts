import { FOOLISH, GOAL_LABELS, WINDOWS, WISE } from './constants'
import { goalTargets, nextGoal } from './goals'
import { whims } from './whims'
import {
  blockersOf,
  deckAt,
  depthOf,
  favorViews,
  goalPlace,
  inText,
  isWalkable,
  ITEMS,
  PRICE_LIST,
  roomAt,
  roomsInSight,
  STEP,
  WATER,
  wishSign,
  type Dir,
  type GameState,
  type Npc,
  type Spot,
} from '@/core'
import { ERRANDS } from '@/core/favors'
import { answerTo } from '@/test-utils/pick-lock'
import type { Player } from '../player'
import type { Script, Style } from './types'

const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right']

/** Actions without the clock moving before the bot gives up. */
const PATIENCE = 60
const LONG_AGO = -999

const stepsBetween = (a: Spot, b: Spot) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

/** Walks and talks through a whole day using only what a player can see. */
class DayBot {
  /** The answer it came for. */
  private want?: string
  /** Whether it has come to do as it is told. */
  private isKeen = false
  private talked = new Set<string>()
  private hasRead = false
  /** The board of the crew, which is a long way down. */
  private hasReadBelow: boolean
  private washed = LONG_AGO
  private treated = LONG_AGO
  private dressed: boolean
  private since = 0
  private idle = 0
  private fled = 0
  private whim: () => number

  constructor(
    private p: Player,
    private style: Style,
    seed: number,
    private script: Script,
  ) {
    this.whim = whims(seed)
    this.dressed = !style.jacket
    this.hasReadBelow = !style.dares
  }

  play() {
    while (!this.p.over) {
      this.watchClock()
      this.act()
    }
  }

  /** The most pressing thing to do. Each of these says whether it did it. */
  private act(): boolean {
    return (
      this.reply() ||
      this.defend() ||
      this.relax() ||
      this.hurry() ||
      this.dress() ||
      this.runErrand() ||
      this.seeDoctor() ||
      this.drink() ||
      this.tip() ||
      this.turnIn() ||
      this.wash() ||
      this.help() ||
      this.passTime() ||
      this.pursueGoal()
    )
  }

  private watchClock() {
    const { clock, phase } = this.p.state
    if (clock !== this.since) {
      this.since = clock
      this.idle = 0
      return
    }
    this.idle++
    if (this.idle <= PATIENCE) return
    const { errands, deaf } = this.script
    if (!errands && !deaf) throw new Error('bot is stuck')
    if (phase === 'explore') this.p.act({ t: 'wait' })
  }

  private isShut({ x, y }: Spot): boolean {
    return roomAt(this.p.state.ship, x, y)?.locked === true
  }

  /** Those that are no deeper in the restricted area than the bot is. */
  private allowed<T extends Spot>(spots: T[]): T[] {
    const { player, ship } = this.p.state
    const depthAt = (spot: Spot) => depthOf(deckAt(ship, spot))
    return spots.filter(spot => depthAt(spot) <= depthAt(player))
  }

  /** Approach the nearest target. True when there, with the talking done. */
  private use(all: Spot[], label?: string): boolean {
    const allowed = this.allowed(all)
    const targets = allowed.length > 0 ? allowed : all
    if (targets.every(spot => this.isShut(spot))) {
      this.use(this.p.npc('muster'), 'Ask for a visitor sticker')
      return false
    }
    if (this.whim() < this.style.lost) return this.stray()
    this.want = label
    const used = this.p.approach(targets)
    while (used && this.p.state.phase === 'dialogue') this.reply()
    this.want = undefined
    return used
  }

  /** One step in any direction, as if there were no map. */
  private stray(): boolean {
    const dir = DIRS[Math.floor(this.whim() * DIRS.length)]!
    this.p.go(dir)
    return false
  }

  private reply(): boolean {
    if (this.p.state.phase !== 'dialogue') return false
    this.p.answer((labels, open) => this.pick(labels, open))
    return true
  }

  private pick(labels: string[], open: number[]): number {
    const { incident, page = 0, pages = [] } = this.p.state.dialogue ?? {}
    const push = answerTo(pages[page] ?? '')
    if (push) return labels.indexOf(push)
    if (this.style.dares && labels.includes('Not today')) return open[0]!
    const find = (starts: string[]) =>
      starts
        .map(start => labels.findIndex(l => l.startsWith(start)))
        .find(i => open.includes(i))
    const wanted = this.want === undefined ? [] : [this.want]
    const chosen = find([...wanted, ...(this.script.prefer ?? [])])
    if (chosen !== undefined) return chosen
    if (this.isKeen && !incident) return open[0]!
    const sane = open.filter(i => !FOOLISH.some(f => labels[i]!.startsWith(f)))
    if (incident && this.whim() < this.style.careless) {
      return sane[Math.floor(this.whim() * sane.length)] ?? open[0]!
    }
    return find(WISE) ?? sane.at(-1) ?? open[0]!
  }

  /** A bill for whoever is about to bite. Without bills, a step or two away. */
  private defend(): boolean {
    const { player, bag } = this.p.state
    const zombies = blockersOf(this.p.state)
    const near = zombies.filter(n => stepsBetween(n, player) === 1)
    if (near.length === 0 || this.script.deaf) return false
    if (this.whim() < this.style.lost) return false
    if (bag.includes('bills')) return this.p.approach(near)
    const roomFrom = (spot: Spot) =>
      Math.min(...zombies.map(n => stepsBetween(n, spot)))
    const [best] = DIRS.map(dir => {
      const x = player.x + STEP[dir][0]
      const y = player.y + STEP[dir][1]
      const isFree = isWalkable(this.p.state, x, y)
      return { dir, room: isFree ? roomFrom({ x, y }) : 0 }
    }).toSorted((a, b) => b.room - a.room)
    if (best!.room < 2 || this.fled >= 2) {
      this.fled = 0
      return false
    }
    this.fled++
    this.p.go(best!.dir)
    return true
  }

  /** Stays put for as long as that counts for a goal. */
  private relax(): boolean {
    const { pastime } = this.p.state
    if (!pastime?.goal && !pastime?.stop) return false
    this.p.act({ t: pastime.goal ? 'wait' : 'interact' })
    return true
  }

  /** Whatever the countdown is for. */
  private hurry(): boolean {
    const { urgent, conditions } = this.p.state
    if (!urgent || this.script.deaf) return false
    if (conditions.includes('urgent')) this.use(this.p.props('toilet'))
    else if (conditions.includes('bitten')) this.attend('bills')
    else if (urgent.label.includes('wave')) this.takeShelter(urgent.target)
    else this.muster()
    return true
  }

  /** Without a target, it is safe where it is. */
  private takeShelter(door?: Spot) {
    const way = door && this.p.toward((x, y) => x === door.x && y === door.y)
    if (way?.dir) this.p.go(way.dir)
    else this.p.act({ t: 'wait' })
  }

  private muster() {
    const { ship } = this.p.state
    const room = ship.rooms.find(r => r.kind === 'muster')!
    const way = this.p.toward(
      (x, y) =>
        x >= room.x &&
        y >= room.y &&
        x < room.x + room.w &&
        y < room.y + room.h,
    )
    if (!way?.dir) throw new Error('at muster but not mustered')
    this.p.go(way.dir)
  }

  private dress(): boolean {
    if (this.dressed) return false
    const wardrobe = this.p.props('wardrobe', 'playerCabin')
    this.dressed = this.use(wardrobe, 'Wear the life jacket')
    return true
  }

  private runErrand(): boolean {
    const errand = this.script.errands?.find(
      q => q.when(this.p) && q.targets(this.p).length > 0,
    )
    if (!errand) return false
    this.use(errand.targets(this.p), errand.label)
    return true
  }

  private seeDoctor(): boolean {
    const { clock, stats, conditions } = this.p.state
    const doctor = this.p.npc('doctor')
    const sick =
      conditions.includes('norovirus') || conditions.includes('foodPoisoning')
    if (sick && stats.money >= 60 && clock - this.treated > 90) {
      if (this.use(doctor, 'Ask to be treated')) {
        this.treated = this.p.state.clock
      }
      return true
    }
    if (stats.health >= 45 || stats.money < 30) return false
    this.use(doctor, 'Get patched up')
    return true
  }

  private drink(below = this.style.thirsty): boolean {
    const { stats, conditions } = this.p.state
    if (stats.hydration >= below) return false
    const pumps = conditions.includes('dark')
      ? []
      : this.p.props('waterFountain')
    this.use([...pumps, ...this.p.props('sink')], 'Drink from the tap')
    return true
  }

  private tip(): boolean {
    const { stats } = this.p.state
    const steward = this.p.npc('steward')
    if (stats.suspicion < 75 || stats.money < 10) return false
    if (steward.length === 0) return false
    this.use(steward, 'Leave a tip')
    return true
  }

  private get goal() {
    return this.style.goals ? nextGoal(this.p) : undefined
  }

  private turnIn(): boolean {
    const { clock } = this.p.state
    if (clock < this.style.bedtime && (this.goal || clock < 1200)) return false
    if (clock < 1260) this.nap()
    else this.goToBed('Go to bed and end the day')
    return true
  }

  private goToBed(label: string) {
    this.use(this.p.props('bed', 'playerCabin'), label)
  }

  /** Nobody can sleep while they are too dry. Some never drink, though. */
  private nap() {
    if (this.p.state.stats.hydration >= WATER.heals) this.goToBed('Take a nap')
    else if (this.style.thirsty < 0) this.p.act({ t: 'wait' })
    else this.drink(WATER.heals)
  }

  private wash(): boolean {
    const every = this.style.goals ? 200 : 300
    if (!this.style.washes) return false
    if (this.p.state.clock - this.washed <= every) return false
    if (this.use(this.p.props('sink'), 'Wash your hands')) {
      this.washed = this.p.state.clock
    }
    return true
  }

  /** Does favors, by the signs over people, the list and the arrow. */
  private help(): boolean {
    if (!this.style.helps || this.goal) return false
    const finds = this.finds()
    const asking = this.asking()
    if (finds.length > 0) {
      this.use(finds)
    } else if (asking.length > 0) {
      this.chat(asking)
    } else if (this.hasRead) {
      return this.doFavor()
    } else this.hasRead = this.use(this.p.props('noticeBoard'))
    return true
  }

  /** Whoever has a sign over their head that is still a surprise. */
  private asking() {
    return this.strangers().filter(npc => wishSign(this.p.state, npc))
  }

  /** What lies about in sight, unless it is in the cabin of somebody else. */
  private finds() {
    const { ship, player } = this.p.state
    const rooms = roomsInSight(ship, player.x, player.y).filter(
      ({ kind }) => kind !== 'cabin',
    )
    return ship.props.filter(
      ({ item, roomId }) => item && rooms.some(({ id }) => id === roomId),
    )
  }

  private doFavor(): boolean {
    const { state } = this.p
    const favor = favorViews(state).find(
      ({ id, status }) =>
        status === 'open' && (this.style.dares || !(id in ERRANDS)),
    )
    if (!favor) return this.readBelow()
    const { id, hint, label } = favor
    const place = goalPlace(state, id)
    if (!place) throw new Error(`No way to go on: ${hint}`)
    if (id in ERRANDS) this.goBelow(place, label)
    else if (hint.includes(' seen ')) this.search(place)
    else this.use([place], `Buy the ${this.missing(hint)}`)
    return true
  }

  private readBelow(): boolean {
    if (this.hasReadBelow) return false
    this.hasReadBelow = this.use(this.p.props('rota', 'mess'))
    return true
  }

  /** One step of an errand. It is asked for by its name once it was put off. */
  private goBelow(place: Spot, label: string) {
    this.isKeen = true
    this.use([place], label)
    this.isKeen = false
  }

  private search({ x, y }: Spot) {
    this.p.go(this.p.toward((toX, toY) => toX === x && toY === y)!.dir!)
  }

  /** Something in the shop that a hint asks for. */
  private missing(hint: string) {
    const { bag } = this.p.state
    const [id] =
      PRICE_LIST.find(([item]) => {
        const { quality = '' } = ITEMS[item]
        return (
          hint.includes(quality) && !bag.some(q => ITEMS[q].quality === quality)
        )
      }) ?? []
    return id && inText(id)
  }

  /** Nothing to do. Meets people, or sleeps. */
  private passTime(): boolean {
    if (this.goal) return false
    const busy = new Set(['captain', 'security'])
    const free = this.style.goals
      ? this.strangers().filter(n => !busy.has(n.id))
      : []
    if (free.length > 0) this.chat(free)
    else this.nap()
    return true
  }

  private strangers() {
    return this.allowed(this.p.state.ship.npcs).filter(
      n => !this.talked.has(n.id) && !this.isShut(n),
    )
  }

  private chat(list: Npc[]) {
    if (!this.use(list, 'Goodbye')) return
    for (const e of this.p.events.slice(-12)) {
      if (e.t === 'spoke') this.talked.add(e.npcId)
    }
  }

  private pursueGoal(): boolean {
    const { goal } = this
    if (!goal) return false
    if (goal === 'gossip' || goal === 'crew') this.mingle(goal === 'crew')
    else if (goal === 'laps') this.pace(this.p.state)
    else this.attend(goal)
    return true
  }

  private mingle(staff: boolean) {
    const list = this.strangers().filter(n => n.staff === staff)
    if (list.length > 0) this.chat(list)
    else this.p.act({ t: 'wait' })
  }

  /** One step along the open deck. */
  private pace({ ship, player }: GameState) {
    const way = this.p.toward(
      (x, y) =>
        (x !== player.x || y !== player.y) &&
        ship.tiles[y * ship.width + x] === 'deck',
    )
    this.p.go(way!.dir!)
  }

  private attend(goal: string) {
    const targets = goalTargets(this.p, goal)
    const isEarly = this.p.state.clock < WINDOWS[goal]![0]
    if (isEarly && this.p.towardAny(targets)?.steps === 0) {
      this.p.act({ t: 'wait' })
    } else this.use(targets, GOAL_LABELS[goal])
  }
}

export function playDay(
  p: Player,
  style: Style,
  seed: number,
  script: Script = {},
) {
  new DayBot(p, style, seed, script).play()
}

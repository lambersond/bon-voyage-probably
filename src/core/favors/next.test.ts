/** @jest-environment node */
import { sysOf, type Favor } from '../context'
import { doorsTo, lockedRoomAt, lookup, roomAt } from '../grid'
import { ITEMS } from '../items'
import { BROKEN, GIFTS } from './constants'
import { favorsOf, isGoodFor, labelOf } from './favors'
import { nextOf } from './next'
import { awake, awakeOn } from '@/test-utils/player'
import { fits } from '@/test-utils/text-problems'
import type { GameState, ItemId } from '../types'

const GIFTS_FOR: Partial<Record<string, ItemId>> = {
  sticky: 'tape',
  metal: 'ladle',
  soft: 'socks',
  loud: 'whistle',
  flat: 'photo',
}

const favorOn = (s: GameState, fits: (favor: Favor) => boolean) =>
  favorsOf(s).find(f => fits(f))!

const isGifts = ({ id }: Favor) => GIFTS[id] !== undefined
const isRepair = ({ id }: Favor) => BROKEN[id] !== undefined
const isKeys = ({ cabinId }: Favor) => cabinId !== undefined

const nextFor = (s: GameState, { id }: Favor) => nextOf(s, id)!

describe('nextOf', () => {
  it('leads to where something was lost, to a tile with room to stand', () => {
    const bad = Array.from({ length: 100 }, (_, n) => {
      const { state } = awake(`next-${n}`)
      const { ship } = state
      const [lost] = favorsOf(state)
      const { tiles } = nextFor(state, lost!)
      const isGood = (i: number) =>
        lookup(ship).walk[i] === 1 &&
        roomAt(ship, i % ship.width, Math.floor(i / ship.width))?.id ===
          lost!.roomId
      return tiles.length > 0 && tiles.every(i => isGood(i)) ? [] : [n]
    }).flat()
    expect(bad).toEqual([])
  })

  it('leaves the last few steps to whoever is there', () => {
    const { state } = awake('next')
    const [lost] = favorsOf(state)
    const { tiles } = nextFor(state, lost!)
    const { width } = state.ship
    const x = tiles[0]! % width
    const y = Math.floor(tiles[0]! / width)
    const there = { ...state, player: { ...state.player, x, y } }
    expect(nextFor(there, lost!)).toMatchObject({
      hint: expect.stringContaining('Last seen in'),
      tiles: [],
    })
  })

  it('leads with keys to the door on their tag, and then to the owner', () => {
    const { state } = awakeOn(s => favorsOf(s).some(f => isKeys(f)))
    const { ship } = state
    const favor = favorOn(state, isKeys)
    const found: GameState = { ...state, bag: ['keys'] }
    const [door] = nextFor(found, favor).tiles
    const behind = lockedRoomAt(
      ship,
      door! % ship.width,
      Math.floor(door! / ship.width),
    )
    expect(behind?.id).toBe(favor.cabinId)

    const rooms = ship.rooms.map(r => ({ ...r, locked: false }))
    const open = { ...found, ship: { ...ship, rooms } }
    expect(nextFor(open, favor).hint).toMatch(/^Take the keys to /)
  })

  it.each<{ id: string; instead: ItemId; real: ItemId }>([
    { id: 'trumpet', instead: 'lobster', real: 'trumpet' },
    { id: 'captains', instead: 'copy', real: 'keys' },
  ])('says that nobody pays for a stand-in: $id', ({ id, instead, real }) => {
    const { state } = awakeOn(s => favorsOf(s)[0]!.id === id)
    const [lost] = favorsOf(state)
    const hintWith = (...bag: ItemId[]) =>
      nextFor({ ...state, bag }, lost!).hint
    expect(hintWith()).toMatch(/^Last seen .* will do, but it pays nothing$/)
    expect(hintWith(instead)).toMatch(/ to .*, at .* \(no pay\)$/)
    expect(hintWith(instead, real)).toMatch(/ to .*, at /)
    expect(hintWith(instead, real)).not.toMatch(/no pay/)
  })

  it('says what is still missing, and once nothing is, where to take it', () => {
    const { state } = awake('next')
    const { wants } = favorOn(state, isGifts)
    const bag = wants.map(quality => GIFTS_FOR[quality]!)
    const hintWith = (items: ItemId[]) => {
      const now = { ...state, bag: items }
      return nextFor(now, favorOn(now, isGifts)).hint
    }
    const [first, second, third] = wants.map(quality => `something ${quality}`)
    expect(hintWith([])).toMatch(
      new RegExp(`Find or buy ${first}, ${second}, and ${third}$`),
    )
    expect(hintWith(bag.slice(1))).toMatch(new RegExp(`Find or buy ${first}$`))
    expect(hintWith(bag)).toMatch(/^You have everything. Take it to /)
  })

  it('names people as one does in the middle of a sentence', () => {
    const { state } = awakeOn(s => favorsOf(s).some(f => f.id === 'mateGifts'))
    const favor = favorOn(state, isGifts)
    const bag = favor.wants.map(quality => GIFTS_FOR[quality]!)
    const { hint } = nextFor({ ...state, bag }, favor)
    expect(hint).toMatch(
      /Take it to your (cousin|friend|boss).*, in your cabin$/,
    )
    expect(nextFor(state, favor).hint).toMatch(/^For your (cousin|friend|boss)/)
  })

  it('knows where somebody is who stands in a door', () => {
    const { state } = awakeOn(s => favorsOf(s)[0]!.id === 'trumpet')
    const { ship } = state
    const cabin = ship.rooms.find(r => r.kind === 'cabin')!
    const [door] = doorsTo(ship, cabin.id)
    const at = { x: door! % ship.width, y: Math.floor(door! / ship.width) }
    const npcs = ship.npcs.map(n => (n.id === 'band' ? { ...n, ...at } : n))
    const found: GameState = {
      ...state,
      bag: ['trumpet'],
      ship: { ...ship, npcs },
    }
    expect(nextFor(found, favorsOf(state)[0]!).hint).toMatch(
      new RegExp(`in (the corridor|${cabin.name})$`),
    )
  })

  it('leads to something that would mend it, or else to the shop', () => {
    const { state } = awakeOn(s => favorsOf(s).some(f => isKeys(f)))
    const { ship } = state
    const favor = favorOn(state, isRepair)
    const { needs } = BROKEN[favor.id]!
    const roomsOf = (s: GameState) => {
      const { hint, tiles } = nextFor(s, favor)
      const at = tiles.map(
        i => roomAt(ship, i % ship.width, Math.floor(i / ship.width))?.id,
      )
      return { hint, at: [...new Set(at)] }
    }
    const [lying, hidden] = ship.props.filter(
      p => p.item && isGoodFor(p.item, favor),
    )
    const { hint, at } = roomsOf(state)
    expect(hint).toContain(`Needs something ${needs}. Look for it at `)
    expect(at).toEqual([lying!.roomId])

    // The other one lies in the cabin of somebody else, which is open now.
    expect(hidden!.roomId).toBe(favorOn(state, isKeys).cabinId)
    const rooms = ship.rooms.map(r => ({ ...r, locked: false }))
    const props = ship.props.filter(p => p !== lying)
    const after = roomsOf({ ...state, ship: { ...ship, props, rooms } })
    expect(after.hint).toContain(`Needs something ${needs}. Look around`)

    const { hint: last } = nextFor({ ...state, bag: [lying!.item!] }, favor)
    const { name } = ship.rooms.find(r => r.id === favor.roomId)!
    expect(last).toContain(` might do. Try it at ${name}`)
    expect(after.at).toEqual([ship.rooms.find(r => r.kind === 'shop')!.id])
  })

  it('fits on the list, whatever is in the bag', () => {
    const bags: ItemId[][] = [[], Object.keys(ITEMS) as ItemId[]]
    const texts = Array.from({ length: 100 }, (_, n) => {
      const { state } = awake(`next-${n}`)
      return favorsOf(state).flatMap(favor => [
        labelOf(favor.id),
        ...bags.map(bag => nextFor({ ...state, bag }, favor).hint),
      ])
    }).flat()
    expect(texts.filter(text => !fits(text, 90))).toEqual([])
  })

  it('has nothing to say about what is done', () => {
    const { state } = awake('next')
    const sys = sysOf(state)
    const [lost, ...others] = sys.favors
    const favors = [{ ...lost!, wants: [] }, ...others]
    const later: GameState = { ...state, sys: { ...sys, favors } }
    expect(nextFor(later, lost!)).toEqual({ hint: '', tiles: [] })
    expect(nextOf(later, 'swim')).toBeUndefined()
  })
})

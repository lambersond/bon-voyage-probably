/** @jest-environment node */
import { contains, distances, isDoor, lookup, tileOf } from '../grid'
import { makeRng } from '../rng'
import { generateShip } from '../ship'
import { layOut } from './lay-out'
import type { ItemId } from '../types'

const THINGS: ItemId[] = ['ice', 'names', 'sticker']

describe('layOut', () => {
  it('puts things on free floor in reach, whatever the locks', () => {
    const bad = Array.from({ length: 100 }, (_, n) => {
      const ship = generateShip(`floor-${n}`)
      const { props, npcs, rooms, spawn, tiles, width } = ship
      const open = rooms.filter(r => !r.locked && r.kind !== 'outerDeck')
      const wanted = open.flatMap(room =>
        THINGS.map(item => ({ kind: 'thing' as const, item, room })),
      )
      const laid = layOut(ship, wanted, makeRng('floor')).props.slice(
        props.length,
      )
      const taken = new Set([...props, ...npcs].map(p => tileOf(ship, p)))
      const dist = distances(lookup(ship).walk, width, tileOf(ship, spawn))
      return laid.filter((thing, i) => {
        const at = tileOf(ship, thing)
        const isBad =
          taken.has(at) ||
          dist[at]! <= 0 ||
          isDoor(tiles[at]) ||
          !contains(wanted[i]!.room, thing.x, thing.y)
        taken.add(at)
        return isBad
      })
    }).flat()
    expect(bad).toEqual([])
  })

  it('leaves nothing behind the furniture of a cabin', () => {
    const hidden = Array.from({ length: 100 }, (_, n) => {
      const ship = generateShip(`behind-${n}`)
      const room = ship.rooms.find(({ kind }) => kind === 'playerCabin')!
      const wanted = [{ kind: 'thing' as const, item: THINGS[0], room }]
      const { x, y } = layOut(ship, wanted, makeRng('behind')).props.at(-1)!
      return [...ship.props, ...ship.npcs].filter(
        p => p.x === x && p.y === y + 1,
      )
    }).flat()
    expect(hidden).toEqual([])
  })
})

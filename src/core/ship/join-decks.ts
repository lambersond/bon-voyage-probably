import { leadsDown } from '../grid'
import type { Deck, Ship, Spot, Stairs, TileKind } from '../types'

/** Rows of sea between two decks. Nobody can see or hear that far. */
const SEA = 8

/** Puts a deck where it belongs in the grid of the whole ship. */
function moveDeck(deck: Ship, dx: number, dy: number, prefix: string): Ship {
  const at = <T extends Spot>(thing: T): T => ({
    ...thing,
    x: thing.x + dx,
    y: thing.y + dy,
  })
  return {
    ...deck,
    decks: deck.decks.map(d => ({ ...d, y: d.y + dy })),
    rooms: deck.rooms.map(room => ({ ...at(room), id: prefix + room.id })),
    props: deck.props.map(prop => ({
      ...at(prop),
      id: prefix + prop.id,
      roomId: prefix + prop.roomId,
    })),
    npcs: deck.npcs.map(npc => ({ ...at(npc), roomId: prefix + npc.roomId })),
  }
}

/** The rows of a deck, made as wide as the ship. */
function widen({ tiles, width, height }: Ship, to: number): TileKind[] {
  const left = Math.floor((to - width) / 2)
  const sea = (count: number) =>
    Array.from({ length: count }, (): TileKind => 'sea')
  return Array.from({ length: height }, (_, y) => [
    ...sea(left),
    ...tiles.slice(y * width, (y + 1) * width),
    ...sea(to - width - left),
  ]).flat()
}

/**
 * Puts all decks into one grid, each of them below the one before, and joins
 * their stairs. The first one stays where it is.
 */
export function joinDecks(main: Ship, below: readonly Ship[]): Ship {
  const { width } = main
  const ship = { ...main }
  for (const deck of below) {
    const { number } = deck.decks[0]!
    const gap = Array.from({ length: SEA * width }, (): TileKind => 'sea')
    const top = ship.height + SEA
    const left = Math.floor((width - deck.width) / 2)
    const moved = moveDeck(deck, left, top, `${number}-`)
    ship.tiles = [...ship.tiles, ...gap, ...widen(deck, width)]
    ship.height = top + deck.height
    ship.decks = [...ship.decks, ...moved.decks]
    ship.rooms = [...ship.rooms, ...moved.rooms]
    ship.props = [...ship.props, ...moved.props]
    ship.npcs = [...ship.npcs, ...moved.npcs]
  }
  return { ...ship, stairs: linkStairs(ship) }
}

const below = ({ x, y }: Spot): Spot => ({ x, y: y + 1 })

/**
 * Every flight down leads to the flight up on the next deck, and back. The
 * lift goes up from the last deck to the stairs on the first one.
 */
function linkStairs({ width, tiles, decks }: Ship): Stairs[] {
  const find = (isIt: (tile: TileKind) => boolean, { y, h }: Deck): Spot => {
    const from = y * width
    const i = tiles.slice(from, from + h * width).findIndex(tile => isIt(tile))
    return { x: i % width, y: y + Math.floor(i / width) }
  }
  const flights = decks.slice(1).flatMap((deck, n) => {
    const down = find(leadsDown, decks[n]!)
    const up = find(tile => tile === 'stairsUp', deck)
    return [
      { ...down, to: below(up) },
      { ...up, to: below(down) },
    ]
  })
  const lift = find(tile => tile === 'lift', decks.at(-1)!)
  return [...flights, { ...lift, to: below(find(leadsDown, decks[0]!)) }]
}

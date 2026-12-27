import { DIRS, distances, groundOf, STEP, tileOf } from '../grid'
import { makeRng } from '../rng'
import type { Dir, Npc, Ship, Spot } from '../types'

/** The tile so many steps ahead of somebody who looks that way. */
const beside = ({ x, y }: Spot, dir: Dir, steps: number): Spot => ({
  x: x + steps * STEP[dir][0],
  y: y + steps * STEP[dir][1],
})

/**
 * Turns people, so that there is room to stand behind everybody. Whoever has to
 * turn for it looks at something, if there is anything: the sea, or a counter.
 * Otherwise into the room, and at a wall only if there is no other way.
 */
export function turnPeople(ship: Ship): Ship {
  const r = makeRng(`${ship.seed}|facing`)
  const dist = distances(groundOf(ship), tileOf(ship, ship.spawn))
  const isFree = (spot: Spot) => dist[tileOf(ship, spot)]! >= 0
  const isSight = ({ x, y }: Spot) =>
    ship.tiles[tileOf(ship, { x, y })] === 'railing' ||
    ship.props.some(p => p.x === x && p.y === y)

  const facingOf = (npc: Npc): Dir => {
    const ways = DIRS.filter(dir => isFree(beside(npc, dir, -1)))
    if (ways.includes(npc.facing)) return npc.facing
    const sights = ways.filter(dir => isSight(beside(npc, dir, 1)))
    const open = ways.filter(dir => isFree(beside(npc, dir, 1)))
    return r.pick([sights, open, ways].find(dirs => dirs.length > 0)!)
  }
  return {
    ...ship,
    npcs: ship.npcs.map(npc => ({ ...npc, facing: facingOf(npc) })),
  }
}

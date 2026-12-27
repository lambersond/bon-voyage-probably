/** @jest-environment node */
import { distances, groundOf, STEP, tileOf } from '../grid'
import { generateShip } from './generate-ship'

const SHIPS = Array.from({ length: 60 }, (_, n) => generateShip(`face-${n}`))

describe('turnPeople', () => {
  it('leaves room to stand behind everybody', () => {
    const cramped = SHIPS.flatMap(ship => {
      const dist = distances(groundOf(ship), tileOf(ship, ship.spawn))
      return ship.npcs
        .filter(({ x, y, facing }) => {
          const [dx, dy] = STEP[facing]
          return dist[tileOf(ship, { x: x - dx, y: y - dy })]! < 0
        })
        .map(({ id }) => `${ship.seed} ${id}`)
    })
    expect(cramped).toEqual([])
  })

  it('has everybody look the same way every time', () => {
    const [ship] = SHIPS
    expect(generateShip(ship!.seed).npcs).toEqual(ship!.npcs)
  })
})

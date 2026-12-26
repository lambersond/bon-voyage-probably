/** @jest-environment node */
import { CREW_ROOMS } from '../constants'
import { doorsOf } from '../grid'
import { generateMainDeck } from './generate-ship'

const SEEDS = 1000

describe('signRooms', () => {
  const ships = Array.from({ length: SEEDS }, (_, i) =>
    generateMainDeck(`sign-${i}`),
  )
  const rooms = ships.flatMap(ship => ship.rooms)

  it('puts hardly any room of the main deck off limits, but some', () => {
    const offLimits = rooms.filter(room => room.isOffLimits)
    expect(offLimits.length).toBeGreaterThan(SEEDS / 100)
    expect(offLimits.length).toBeLessThan((SEEDS * 8) / 100)
    expect(offLimits.every(({ kind }) => CREW_ROOMS.has(kind))).toBe(true)
  })

  it('has a sign only on the doors to those', () => {
    const doors = ships.flatMap(ship =>
      [...doorsOf(ship, room => CREW_ROOMS.has(room.kind))].map(
        ([i, room]) => [ship.tiles[i], room] as const,
      ),
    )
    const signed = doors.filter(([tile]) => tile === 'crewDoor')
    expect(signed.length).toBeGreaterThan(0)
    expect(signed.every(([, room]) => room.isOffLimits)).toBe(true)
    expect(ships.flatMap(ship => ship.tiles)).toContain('door')
  })

  it('calls an office by its name, unless guests must keep out', () => {
    const offices = rooms.filter(({ kind }) => kind === 'crew')
    const names = (isOffLimits: boolean) =>
      new Set(
        offices
          .filter(room => (room.isOffLimits ?? false) === isOffLimits)
          .map(({ name }) => name),
      )
    expect(names(true)).toEqual(new Set(['Crew Only']))
    expect(names(false)).toEqual(new Set(['Guest Relations', 'Complaints']))
  })
})

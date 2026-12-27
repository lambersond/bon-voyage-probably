/** @jest-environment node */
import { CREW_ROOMS } from '../constants'
import { doorsTo } from '../grid'
import { generateMainDeck } from './generate-ship'
import { awakeOn, visit } from '@/test-utils/player'
import type { GameState } from '../types'

const SHIPS = Array.from({ length: 300 }, (_, n) =>
  generateMainDeck(`sign-${n}`),
)

const officeOf = ({ ship }: GameState) => ship.rooms.find(r => r.isOffLimits)

describe('the head office', () => {
  it('is on about four ships in a hundred, and is always locked', () => {
    const offices = SHIPS.flatMap(ship => ship.rooms.filter(r => r.isOffLimits))
    expect(offices.length).toBeGreaterThan(SHIPS.length * 0.03)
    expect(offices.length).toBeLessThan(SHIPS.length * 0.055)
    for (const room of offices) {
      expect(room).toMatchObject({
        kind: 'crew',
        name: 'Head Office',
        locked: true,
      })
    }
  })

  it('has the only red door of the crew that guests can see upstairs', () => {
    const isRed = (ship: (typeof SHIPS)[number], isOffice: boolean) =>
      ship.rooms
        .filter(r => CREW_ROOMS.has(r.kind) && !!r.isOffLimits === isOffice)
        .flatMap(r => doorsTo(ship, r.id).map(at => ship.tiles[at]))
    const plain = SHIPS.flatMap(ship => isRed(ship, false))
    const red = SHIPS.flatMap(ship => isRed(ship, true))
    expect(new Set(plain)).toEqual(new Set(['door']))
    expect(new Set(red)).toEqual(new Set(['crewDoor']))
  })

  it('says so on the door', () => {
    const p = awakeOn(s => officeOf(s) !== undefined)
    const { ship } = p.state
    const doors = doorsTo(ship, officeOf(p.state)!.id).map(at => ({
      x: at % ship.width,
      y: Math.floor(at / ship.width),
    }))
    expect(visit(p, doors).said).toContain('HEAD OFFICE')
  })

  it('has the tips of every bar, for whoever gets in', () => {
    const p = awakeOn(s => officeOf(s) !== undefined)
    const { id } = officeOf(p.state)!
    const { ship, stats } = p.state
    const rooms = ship.rooms.map(r => ({ ...r, locked: false }))
    p.state = { ...p.state, ship: { ...ship, rooms } }
    const jars = ship.props.filter(q => q.id === 'crate1' && q.roomId === id)
    expect(visit(p, jars, 'Take the tips').said).toContain('Forty tip jars')
    expect(p.state.stats.money).toBe(stats.money + 60)
    // And a few for the way there.
    expect(p.state.stats.suspicion).toBeGreaterThan(stats.suspicion + 10)
    expect(visit(p, jars).said).toContain('They are empty again.')
  })

  it('has the only tip jars aboard', () => {
    const p = awakeOn(s => officeOf(s) === undefined)
    const { ship } = p.state
    const rooms = ship.rooms.map(r => ({ ...r, locked: false }))
    p.state = { ...p.state, ship: { ...ship, rooms } }
    const crates = ship.props.filter(q => q.id === 'crate1')
    expect(visit(p, crates).offered).toContain('Look inside')
  })
})

/** @jest-environment node */
import { sysOf } from '../context'
import { doorsOf } from '../grid'
import { awake } from '@/test-utils/player'

describe('wrongDoor', () => {
  it('happens at the door of the office, whatever is on it', () => {
    const p = awake('deck')
    const { ship } = p.state
    const office = ship.rooms.find(r => r.kind === 'crew')!
    p.state = {
      ...p.state,
      sys: {
        ...sysOf(p.state),
        sched: [{ id: 'wrongDoor', from: 0, to: 2000 }],
        lastIncident: 0,
      },
    }
    const doors = [...doorsOf(ship, r => r.id === office.id).keys()]
    const spots = doors.map(i => ({
      x: i % ship.width,
      y: Math.floor(i / ship.width),
    }))
    while (!p.state.dialogue) p.go(p.towardAny(spots)!.dir!)
    expect(p.state.dialogue).toMatchObject({
      incident: 'wrongDoor',
      pages: [
        `A door marked ${office.name.toUpperCase()} is open. The latch has given up.`,
        expect.any(String),
      ],
    })
  })
})

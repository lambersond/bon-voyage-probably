/** @jest-environment node */
import { generateShip } from './generate-ship'
import { validateShip } from './validate-ship'
import type { Ship } from '../types'

describe('validateShip', () => {
  const ship = generateShip('broken')
  const problemsAfter = (change: (s: Ship) => void) => {
    const copy = structuredClone(ship)
    change(copy)
    return validateShip(copy)
  }

  it('accepts a ship as it was built', () => {
    expect(validateShip(ship)).toEqual([])
  })

  it('names what is missing', () => {
    const noBar = problemsAfter(s => {
      s.rooms = s.rooms.filter(r => r.kind !== 'bar')
    })
    expect(noBar).toContain('missing bar')
    const noToilets = problemsAfter(s => {
      s.props = s.props.filter(p => p.kind !== 'toilet')
    })
    expect(noToilets).toContain('toilets')
  })

  it('keeps deck chairs beside the man who rearranges them', () => {
    const tidy = problemsAfter(s => {
      const { x, y } = s.npcs.find(n => n.id === 'chairman')!
      s.props = s.props.filter(
        p =>
          p.kind !== 'deckChair' || Math.abs(p.x - x) + Math.abs(p.y - y) > 3,
      )
    })
    expect(tidy).toContain('nothing to rearrange')
  })

  it('does not let a lock cut off anything but its own room', () => {
    const shut = problemsAfter(s => {
      for (const r of s.rooms) r.locked = r.kind === 'corridor'
    })
    expect(shut).not.toEqual([])
    expect(shut.every(problem => problem.startsWith('locks: '))).toBe(true)
    const crewOnly = problemsAfter(s => {
      for (const r of s.rooms) r.locked = r.kind === 'crew'
    })
    expect(crewOnly).toEqual([])
  })

  it.each<[string, (s: Ship) => void]>([
    [
      'rooms without doors',
      s => {
        s.tiles = s.tiles.map(t => (t === 'door' ? 'wall' : t))
      },
    ],
    [
      'nobody aboard',
      s => {
        s.npcs = []
      },
    ],
    [
      'deck outside the hull',
      s => {
        s.tiles[0] = 'deck'
      },
    ],
    [
      'a person outside their room',
      s => {
        s.npcs[0]!.x = 0
      },
    ],
  ])('refuses %s', (_, change) => {
    expect(problemsAfter(change)).not.toEqual([])
  })
})

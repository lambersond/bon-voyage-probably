import { LAYER } from './constants'
import { Fog } from './fog'
import { createGame } from '@/core'
import type Phaser from 'phaser'

const { ship } = createGame('deck')
const [here, there] = ship.rooms.filter(
  ({ kind }) => kind !== 'pool' && kind !== 'outerDeck',
)

/** The few things that a real sheet does for the fog. */
const makeSheet = () => {
  const sheet = {
    alpha: 1,
    active: true,
    setOrigin: () => sheet,
    setDepth: () => sheet,
    setAlpha: (alpha: number) => {
      sheet.alpha = alpha
      return sheet
    },
    destroy: () => {
      sheet.active = false
    },
  }
  return sheet
}
const scene = {
  add: { tileSprite: makeSheet },
} as unknown as Phaser.Scene

describe('game/deck/fog', () => {
  it('should cover every room indoors that was not seen', () => {
    const fog = new Fog(scene, ship.rooms, new Set([here!.id]))
    expect(fog.size).toBe(ship.rooms.length - 3)
    expect(fog.clarity(here!.id)).toBe(1)
    expect(fog.clarity(there!.id)).toBe(0)
    for (const { id, kind } of ship.rooms) {
      if (kind === 'pool' || kind === 'outerDeck') {
        expect(fog.clarity(id)).toBe(1)
      }
    }
  })

  it('should lie over the floor', () => {
    expect(LAYER.fog).toBeGreaterThan(LAYER.flat)
  })

  it('should lift bit by bit, and stay away', () => {
    const fog = new Fog(scene, ship.rooms, new Set())
    const { size } = fog
    const seen = new Set([here!.id])
    fog.update(seen, 100, false)
    expect(fog.clarity(here!.id)).toBeGreaterThan(0)
    expect(fog.clarity(here!.id)).toBeLessThan(1)
    expect(fog.clarity(there!.id)).toBe(0)

    fog.update(seen, 1000, false)
    expect(fog.clarity(here!.id)).toBe(1)
    expect(fog.size).toBe(size - 1)
  })

  it('should lift at once for people who want less motion', () => {
    const fog = new Fog(scene, ship.rooms, new Set())
    fog.update(new Set([here!.id]), 1, true)
    expect(fog.clarity(here!.id)).toBe(1)
  })
})

/** @jest-environment node */
import { atHome, satisfaction } from './undead'
import { awake } from '@/test-utils/player'
import type { Npc } from './types'

describe('undead', () => {
  const { ship } = awake('deck').state
  const guest = ship.npcs.find(npc => !npc.staff)!
  const waiter = ship.npcs.find(npc => npc.staff)!
  const { x, y } = guest
  const zombie: Npc = { ...guest, x: x + 1, undead: 'roaming', home: { x, y } }

  it('counts the player as a guest, but nobody of the crew', () => {
    const npcs = [zombie, guest, guest, waiter, waiter]
    expect(satisfaction({ ...ship, npcs })).toBe(25)
  })

  it('knows where everybody belongs', () => {
    const { npcs } = atHome({ ...ship, npcs: [zombie, waiter] })
    expect(npcs).toEqual([{ ...guest, undead: 'roaming' }, waiter])
  })
})

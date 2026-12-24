import { darkness, torchAlpha } from './darkness'

describe('game/deck/darkness', () => {
  it('should leave the player in the light and hide what is far away', () => {
    expect(torchAlpha(0, true)).toBe(0)
    expect(torchAlpha(200, true)).toBe(torchAlpha(200, false))
    expect(torchAlpha(200, true)).toBeGreaterThan(torchAlpha(55, true))
  })

  it('should mix two rings pixel by pixel where they meet', () => {
    expect(torchAlpha(32, true)).toBe(torchAlpha(20, true))
    expect(torchAlpha(32, false)).toBe(torchAlpha(40, false))
  })

  it.each([
    { name: 'the power is on', dark: false, clock: 1300, out: false, goal: 0 },
    { name: 'the power is out', dark: true, clock: 600, out: false, goal: 1 },
    { name: 'outside by day', dark: true, clock: 1220, out: true, goal: 0 },
    { name: 'outside at night', dark: true, clock: 1221, out: true, goal: 0.6 },
  ])('should be $goal when $name', ({ dark, clock, out, goal }) => {
    const conditions = dark ? (['dark'] as const) : []
    expect(darkness({ clock, conditions: [...conditions] }, out)).toBe(goal)
  })
})

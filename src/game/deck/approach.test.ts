import { approach } from './approach'

describe('game/deck/approach', () => {
  it.each([
    [0, 10, 3, 3],
    [10, 0, 3, 7],
    [9, 10, 3, 10],
    [1, 0, 3, 0],
    [5, 5, 3, 5],
  ])('should go from %d toward %d by at most %d', (from, goal, by, to) => {
    expect(approach(from, goal, by)).toBe(to)
  })
})

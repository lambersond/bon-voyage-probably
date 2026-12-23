import { directionAt } from './utils'

describe('components/play/touch-controls/utils', () => {
  it.each([
    [0.4, 0.1, 'right'],
    [-0.4, 0.1, 'left'],
    [0.1, 0.4, 'down'],
    [0.1, -0.4, 'up'],
    [0.05, -0.05, undefined],
  ])('should read a finger at %d, %d as %s', (x, y, dir) => {
    expect(directionAt(x, y)).toBe(dir)
  })
})

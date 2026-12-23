import { fitView } from './fit'

const box = { left: 0, top: 0, width: 1000, height: 500 }

describe('game/deck/fit', () => {
  it.each([
    { dpr: 1, k: 3, width: 720, height: 480 },
    { dpr: 2, k: 6, width: 720, height: 480 },
    { dpr: 1.5, k: 4, width: 640, height: 426.67 },
  ])(
    'should pick whole device pixels at a ratio of $dpr',
    ({ dpr, k, width, height }) => {
      const fit = fitView(box, dpr)
      expect(fit.k).toBe(k)
      expect(fit.scale).toBeCloseTo(k / dpr)
      expect(fit.width).toBeCloseTo(width)
      expect(fit.height).toBeCloseTo(height)
    },
  )

  it('should center the view on the grid of device pixels', () => {
    const { left, top } = fitView({ ...box, left: 10.3, top: 4.7 }, 2)

    expect(((10.3 + left) * 2) % 1).toBeCloseTo(0)
    expect(((4.7 + top) * 2) % 1).toBeCloseTo(0)
    expect(left).toBeCloseTo(140, 0)
    expect(top).toBeCloseTo(10, 0)
  })

  it.each([2, 3])('should fill the width of a phone at a ratio of %d', dpr => {
    const fit = fitView({ left: 8, top: 100, width: 374, height: 400 }, dpr)
    expect(fit.width).toBeCloseTo(374)
    expect(fit.height).toBeCloseTo(249.33)
    expect(fit.left).toBeCloseTo(0)
  })

  it('should forgive a box that is a rounding error short', () => {
    expect(fitView({ ...box, width: 719.99, height: 480 }, 1).k).toBe(3)
  })

  it('should never shrink below one pixel per pixel', () => {
    expect(fitView({ ...box, width: 100, height: 50 }, 1).k).toBe(1)
  })
})

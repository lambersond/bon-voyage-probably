import { daylight, softer, WHITE } from './light'

const blue = (tint: number) => tint & 255
const red = (tint: number) => tint >> 16

describe('game/deck/light', () => {
  it('should leave the art alone for most of the day', () => {
    expect(daylight(9 * 60 + 20)).toBe(WHITE)
    expect(daylight(13 * 60)).toBe(WHITE)
    expect(daylight(18 * 60)).toBe(WHITE)
  })

  it('should turn warm at sunset and blue at night', () => {
    const sunset = daylight(19 * 60)
    const night = daylight(24 * 60)
    expect(red(sunset)).toBeGreaterThan(blue(sunset))
    expect(blue(night)).toBeGreaterThan(red(night))
  })

  it('should change at most every five minutes', () => {
    expect(daylight(1129)).toBe(daylight(1125))
    expect(daylight(1130)).not.toBe(daylight(1125))
  })

  it('should keep the last light after midnight', () => {
    expect(daylight(24 * 60 + 90)).toBe(daylight(24 * 60))
  })

  it('should bring a tint halfway to white', () => {
    expect(softer(0)).toBe(Number.parseInt('808080', 16))
    expect(softer(WHITE)).toBe(WHITE)
  })
})

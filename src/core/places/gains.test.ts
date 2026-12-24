/** @jest-environment node */
import { REMEDIES } from '../constants'
import { gains } from './gains'

describe('gains', () => {
  it('says what something costs and what it is good for', () => {
    expect(gains(REMEDIES.barWater)).toBe('$4, 2 minutes, +40 water')
    expect(gains(REMEDIES.nap)).toBe('60 minutes, +15 health')
  })

  it('says what is lost, too', () => {
    expect(gains(REMEDIES.bread)).toBe('10 minutes, +7 health, -3 water')
  })
})

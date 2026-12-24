import { howFar } from './utils'

describe('core/incidents/utils', () => {
  it('should say how far something is', () => {
    expect(howFar(0)).toBe('right here')
    expect(howFar(1)).toBe('1 minute away')
    expect(howFar(12)).toBe('12 minutes away')
  })
})

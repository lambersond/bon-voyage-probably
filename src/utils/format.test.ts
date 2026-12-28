import { causeName, formatDate, formatScore, outcomeName } from './format'

describe('utils/format', () => {
  it.each([
    [0, '0'],
    [-0, '0'],
    [999, '999'],
    [1000, '1,000'],
    [-1_234_567, '-1,234,567'],
  ])('should write the score %d as %s', (score, text) => {
    expect(formatScore(score)).toBe(text)
  })

  it('should write dates in UTC', () => {
    expect(formatDate(new Date('2030-05-01T23:59:00Z'))).toBe('May 1, 2030')
  })

  it('should put outcomes and causes in player words', () => {
    expect(outcomeName('abandoned')).toBe('Wandered off')
    expect(causeName('murderedByCrew')).toBe('Met the crew in private')
  })
})

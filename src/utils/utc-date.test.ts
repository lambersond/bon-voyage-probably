import { isUtcDate, utcDate } from './utc-date'

describe('utils/utc-date', () => {
  it.each([utcDate(), '2024-02-29', '0001-01-01', '9999-12-31'])(
    'should accept %s',
    date => {
      expect(isUtcDate(date)).toBe(true)
    },
  )

  it.each([
    '2023-02-29',
    '2026-1-1',
    'yesterday',
    '',
    '0000-01-01',
    '+010000-01',
    '-000001-01',
  ])('should refuse %j', date => {
    expect(isUtcDate(date)).toBe(false)
  })
})

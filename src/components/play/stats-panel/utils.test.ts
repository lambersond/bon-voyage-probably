import { conditionLabels, dollars, warningFor } from './utils'

describe('components/play/stats-panel/utils', () => {
  it.each([
    ['health', 36, undefined],
    ['health', 35, 'Low'],
    ['health', 15, 'Dying'],
    ['hydration', 35, 'Thirsty'],
    ['hydration', 15, 'Thirsty'],
    ['hydration', 14, 'Parched'],
    ['suspicion', 49, undefined],
    ['suspicion', 50, 'Watched'],
    ['suspicion', 80, 'Marked'],
  ] as const)('should warn about %s at %d with %s', (stat, value, warning) => {
    expect(warningFor(stat, value)).toBe(warning)
  })

  it('should put the minus before the dollar sign', () => {
    expect([dollars(20), dollars(0), dollars(-5)]).toEqual(['$20', '$0', '-$5'])
  })

  it('should label conditions in a fixed order', () => {
    expect(conditionLabels(['dark', 'norovirus'])).toEqual([
      'Norovirus',
      'Power cut',
    ])
  })
})

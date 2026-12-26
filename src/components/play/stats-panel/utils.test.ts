import { chipsOf, dollars, warningFor } from './utils'
import { createGame, type GameState } from '@/core'

const state = createGame('panel')
const guest = state.ship.npcs.find(({ staff }) => !staff)

const chips = (changes: Partial<GameState>) => chipsOf({ ...state, ...changes })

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
    expect(chips({ conditions: ['dark', 'norovirus'] })).toEqual([
      'Norovirus',
      'Power cut',
    ])
  })

  it('should say how many guests are satisfied, but not that nobody is', () => {
    const npcs = [
      { ...guest!, undead: 'roaming' as const },
      { ...guest!, undead: 'cured' as const },
      guest!,
    ]
    expect(chips({})).toEqual([])
    expect(
      chips({ conditions: ['bitten'], ship: { ...state.ship, npcs } }),
    ).toEqual(['Turning green', 'Satisfied: 25%'])
  })
})

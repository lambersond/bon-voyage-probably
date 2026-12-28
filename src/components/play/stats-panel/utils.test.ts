import { chipsOf, dollars, warningFor } from './utils'
import { createGame, type GameState } from '@/core'
import { sysOf } from '@/core/context'
import { onDeck } from '@/test-utils/player'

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
      'Power outage',
    ])
  })

  it('should say how closely the player is watched, or why nobody looks', () => {
    const below = onDeck(14).state
    const washer = below.ship.props.find(({ kind }) => kind === 'washer')!
    const inLaundry = { ...below, player: { ...below.player, ...washer } }
    const { errands, ...sys } = sysOf(below)
    const done = errands.map(errand => ({ ...errand, step: 9 }))
    const states: GameState[] = [
      below,
      { ...below, bag: ['sticker'] },
      { ...below, conditions: ['dark'] },
      inLaundry,
      { ...below, sys: { ...sys, errands: done } },
    ]
    expect(states.map(s => chipsOf(s)[0])).toEqual([
      'Suspicion: +1 every minute',
      'Suspicion: +1 every 2 min',
      'Too dark to be noticed',
      'Nobody looks in here',
      'Deck 14 knows you',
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
    ).toEqual(['Turning green', 'Satisfied guests: 25%'])
  })
})

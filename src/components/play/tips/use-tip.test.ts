import { act, renderHook } from '@testing-library/react'
import { useTip } from './use-tip'
import { describeTarget, type GameState } from '@/core'
import { exploringSession, restingSession } from '@/test-utils/client/sessions'
import { awake, onDeck, sneakUpOn, visit } from '@/test-utils/player'

jest.mock('@/lib/auth-client', () => ({}))

const well = exploringSession().getState()
const thirsty: GameState = { ...well, stats: { ...well.stats, hydration: 49 } }
const { ship } = well
const buffet = ship.rooms.find(({ kind }) => kind === 'buffet')!
const zombie = { ...ship.npcs[0]!, undead: 'roaming' as const }

/** Right behind whoever shares the cabin. */
function behindMate() {
  const p = awake('deck')
  sneakUpOn(p, 'mate')
  return p.state
}

const show = (state: GameState) => {
  const { result, rerender } = renderHook(
    ({ now, isFree }) => useTip(now, isFree),
    { initialProps: { now: state, isFree: true } },
  )
  return {
    text: () => result.current.tip?.text,
    open: (panel: string) => act(() => result.current.readIn(panel)),
    next: (now: GameState, isFree = true) => rerender({ now, isFree }),
  }
}

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms))

describe('components/play/tips/use-tip', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.useFakeTimers()
  })
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('should have nothing to say to someone who is well', () => {
    expect(show(well).text()).toBeUndefined()
  })

  it('should not say of keys that anything like them would do', () => {
    expect(show({ ...well, bag: ['jacket', 'keys'] }).text()).toBeUndefined()
  })

  it.each<[string, Partial<GameState>, string]>([
    ['a zombie', { ship: { ...ship, npcs: [zombie] } }, 'every 2 of yours'],
    ['norovirus', { conditions: ['norovirus'] }, "While you're sick"],
    ['bad food', { conditions: ['foodPoisoning'] }, "While you're sick"],
    ['bruises', { stats: { ...well.stats, health: 69 } }, 'Rest to get well'],
    ['a buffet', { player: { ...well.player, ...buffet } }, 'Wash your hands'],
    ['the first find', { bag: ['tape'] }, 'something sticky, metal'],
    ['a file', { stats: { ...well.stats, suspicion: 50 } }, 'a file on you'],
    ['decks for the crew', onDeck(11).state, 'faster the deeper you go'],
    ['a back', behindMate(), 'From right behind somebody'],
    ['a fork', { bag: ['fork'] }, 'A fork opens locks'],
  ])('should have a word about %s', (_, change, text) => {
    expect(show({ ...well, ...change }).text()).toContain(text)
  })

  it('should not speak of pockets to whoever stands before somebody', () => {
    const p = awake('deck')
    visit(p, p.npc('mate'))
    expect(describeTarget(p.state)).toMatch(/^Talk to /)
    expect(show(p.state).text()).toBeUndefined()
  })

  it('should not warn of the crew where nobody notices the player', () => {
    const { state } = onDeck(11)
    expect(show({ ...state, conditions: ['dark'] }).text()).toBeUndefined()
  })

  it('should explain how time goes by at rest', () => {
    const { text } = show(restingSession().getState())
    expect(text()).toContain('you heal 3 times as fast')
  })

  it.each<[string, Partial<GameState>]>([
    ['ill', { conditions: ['norovirus'] }],
    ['dry', { stats: { ...well.stats, health: 20, hydration: 49 } }],
  ])('should not send anyone to rest who is %s', (_, change) => {
    const { text } = show({ ...restingSession().getState(), ...change })
    for (let n = 0; n < 60 && text(); n++) {
      expect(text()).not.toMatch(/rest to get well|heal \d times/i)
      wait(1000)
    }
    expect(text()).toBeUndefined()
  })

  it('should help once, for long enough to read it', () => {
    const { text, next } = show(thirsty)
    expect(text()).toContain(
      'Below 50 water, your health stops coming back by itself.',
    )
    next({ ...thirsty, clock: thirsty.clock + 1 })
    wait(8000)
    expect(text()).toContain('Below 50 water')
    wait(1000)
    expect(text()).toBeUndefined()
    expect(show(thirsty).text()).toBeUndefined()
  })

  it('should give one tip after the other', () => {
    const { text } = show({ ...thirsty, conditions: ['norovirus'] })
    expect(text()).toContain("While you're sick")
    wait(9000)
    expect(text()).toContain('Below 50 water')
  })

  it('should go on where it was cut short', () => {
    const { text, next } = show(thirsty)
    wait(6000)
    next(thirsty, false)
    expect(text()).toBeUndefined()
    wait(60_000)
    next(thirsty)
    wait(2000)
    expect(text()).toContain('Below 50 water')
    wait(1000)
    expect(text()).toBeUndefined()
  })

  it('should stay until it is read, even if the moment passes', () => {
    const { text, next } = show(restingSession().getState())
    wait(1000)
    next(well)
    wait(7000)
    expect(text()).toContain('you heal 3 times as fast')
    wait(1000)
    expect(text()).toBeUndefined()
  })

  it('should wait for someone to look at it', () => {
    const { text } = show(thirsty)
    const look = jest.spyOn(document, 'visibilityState', 'get')
    look.mockReturnValue('hidden')
    wait(60_000)
    look.mockReturnValue('visible')
    expect(text()).toContain('Below 50 water')
  })

  it('should be done once the player opens what it leads to', () => {
    const { text, open, next } = show(thirsty)
    next(thirsty, false)
    open('bag')
    next(thirsty)
    expect(text()).toContain('Below 50 water')
    next(thirsty, false)
    open('health')
    next(thirsty)
    expect(text()).toBeUndefined()
  })
})

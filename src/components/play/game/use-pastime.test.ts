import { renderHook } from '@testing-library/react'
import { usePastime } from './use-pastime'
import { restingSession } from '@/test-utils/client/sessions'

const setUp = () => {
  const session = restingSession()
  const { clock } = session.getState()
  renderHook(() => usePastime(session, true))
  return { session, passed: () => session.getState().clock - clock }
}

describe('components/play/game/use-pastime', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('should not wait for five minutes when the player has just got up', () => {
    const { session, passed } = setUp()
    session.dispatch({ t: 'interact' })
    // The screen has not caught up yet, so the timer still runs.
    jest.advanceTimersByTime(1000)
    expect(passed()).toBe(0)
  })

  it('should stand still while nobody can see it', () => {
    const { passed } = setUp()
    const look = jest.spyOn(document, 'visibilityState', 'get')
    look.mockReturnValue('hidden')
    jest.advanceTimersByTime(10_000)
    expect(passed()).toBe(0)
    look.mockReturnValue('visible')
    jest.advanceTimersByTime(2000)
    expect(passed()).toBe(2)
  })
})

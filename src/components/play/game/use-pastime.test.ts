import { renderHook } from '@testing-library/react'
import { usePastime } from './use-pastime'
import { Walker } from '@/game/walker'
import { restingSession } from '@/test-utils/client/sessions'

describe('components/play/game/use-pastime', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('should stand still while nobody can see it', () => {
    const session = restingSession()
    const walker = new Walker(session)
    const { clock } = session.getState()
    renderHook(() => usePastime(walker, true))
    const passedAfter = (seconds: number) => {
      for (let n = 0; n < seconds; n++) {
        jest.advanceTimersByTime(1000)
        walker.update(1)
      }
      return session.getState().clock - clock
    }
    const look = jest.spyOn(document, 'visibilityState', 'get')
    look.mockReturnValue('hidden')
    expect(passedAfter(10)).toBe(0)
    look.mockReturnValue('visible')
    expect(passedAfter(2)).toBe(2)
  })
})

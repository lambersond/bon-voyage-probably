import { act, fireEvent, render, screen } from '@testing-library/react'
import { Tips } from './tips'
import { exploringSession, restingSession } from '@/test-utils/client/sessions'
import type { GameState } from '@/core'

jest.mock('@/lib/auth-client', () => ({}))

const well = exploringSession().getState()
const thirsty: GameState = { ...well, stats: { ...well.stats, hydration: 49 } }

const show = (state: GameState) => {
  const onMore = jest.fn()
  const { container, rerender } = render(<Tips state={state} onMore={onMore} />)
  return {
    container,
    onMore,
    next: (after: GameState) =>
      rerender(<Tips state={after} onMore={onMore} />),
  }
}

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms))

describe('components/play/tips', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.useFakeTimers()
  })
  afterEach(() => jest.useRealTimers())

  it('should say nothing to someone who is well', () => {
    expect(show(well).container).toHaveTextContent(/^$/)
  })

  it('should help once, for long enough to read it', () => {
    const { container, next } = show(thirsty)
    expect(container).toHaveTextContent('Below 50 water you no longer heal.')
    next({ ...thirsty, clock: thirsty.clock + 1 })
    wait(5000)
    expect(container).toHaveTextContent('Below 50 water')
    wait(5000)
    expect(container).toHaveTextContent(/^$/)
    expect(show(thirsty).container).toHaveTextContent(/^$/)
  })

  it('should give one tip after the other', () => {
    const ill: GameState = { ...thirsty, conditions: ['norovirus'] }
    const { container } = show(ill)
    expect(container).toHaveTextContent('Being ill dries you out')
    wait(9000)
    expect(container).toHaveTextContent('Below 50 water')
  })

  it('should explain how time goes by at rest', () => {
    const { container } = show(restingSession().getState())
    expect(container).toHaveTextContent('you heal 3 times as fast')
  })

  it('should lead to the whole guide', () => {
    const { container, onMore } = show(thirsty)
    fireEvent.click(screen.getByRole('button', { name: /More/ }))
    expect(onMore).toHaveBeenCalledTimes(1)
    expect(container).toHaveTextContent(/^$/)
  })
})

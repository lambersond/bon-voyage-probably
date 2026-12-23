import { useEffect, type ComponentProps } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import '@/test-utils/client/browser-apis'
import { Game } from './game'
import { GameSession } from '@/game/session'
import { answer, newSession } from '@/test-utils/client/sessions'
import { utcDate } from '@/utils/utc-date'
import type { ShipView } from '../ship-view'

jest.mock('@/lib/auth-client', () => ({}))
// Phaser needs a real canvas. What lies on top of the picture stays.
jest.mock('../ship-view', () => ({
  ShipView: ({ children, below, onReady }: ComponentProps<typeof ShipView>) => {
    useEffect(() => onReady(), [onReady])
    return (
      <>
        {children}
        {below}
      </>
    )
  },
}))

const show = (session: GameSession) =>
  render(<Game session={session} onLeave={jest.fn()} onAbandon={jest.fn()} />)

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms))

/** Clicks in one and the same spot, whatever is there. */
const clickThere = (target: Element) =>
  fireEvent.click(target, { detail: 1, clientX: 300, clientY: 400 })

/** A voyage that has come to a question. */
const askingSession = () => {
  const session = newSession()
  for (;;) {
    const { dialogue } = session.getState()
    const isLast = dialogue?.page === (dialogue?.pages.length ?? 0) - 1
    if (dialogue && isLast && dialogue.choices.length > 1) return session
    if (dialogue) answer(session)
    else session.dispatch({ t: 'wait' })
  }
}

describe('components/play/game', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('should not take an answer from someone who clicks on and on', () => {
    const session = askingSession()
    const count = session.actions.length
    show(session)
    wait(200)
    clickThere(screen.getByRole('button', { name: 'Skip' }))
    wait(600)
    const [first] = screen.getAllByRole('listitem')
    const button = first!.querySelector('button')!
    clickThere(button)
    expect(session.actions).toHaveLength(count)

    wait(2000)
    clickThere(button)
    expect(session.actions.at(-1)).toEqual({ t: 'choose', i: 0 })
  })

  it('should say when a voyage cannot be ranked', () => {
    const { unmount } = show(newSession())
    expect(screen.getByText('Not ranked')).toBeInTheDocument()
    unmount()

    const info = { seed: 'deck', mode: 'daily', date: utcDate() } as const
    show(new GameSession(info))
    expect(screen.queryByText('Not ranked')).not.toBeInTheDocument()
  })
})

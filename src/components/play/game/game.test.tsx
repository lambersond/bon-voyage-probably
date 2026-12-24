import { useEffect, type ComponentProps } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import '@/test-utils/client/browser-apis'
import { Game } from './game'
import { GameSession } from '@/game/session'
import {
  answer,
  exploringSession,
  newSession,
  restingSession,
} from '@/test-utils/client/sessions'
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

/** Skips to the answers. The first of them lies right where "Skip" was. */
const skipToAnswers = () => {
  wait(200)
  clickThere(screen.getByRole('button', { name: 'Skip' }))
  return screen.getAllByRole('listitem')[0]!.querySelector('button')!
}

describe('components/play/game', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.useFakeTimers()
  })
  afterEach(() => jest.useRealTimers())

  it('should not take an answer before it was read', () => {
    const session = askingSession()
    const count = session.actions.length
    show(session)
    const button = skipToAnswers()
    wait(600)
    clickThere(button)
    expect(session.actions).toHaveLength(count)

    wait(1000)
    clickThere(button)
    expect(session.actions.at(-1)).toEqual({ t: 'choose', i: 0 })
  })

  it.each([100, 250, 450])(
    'should not be answered by clicks every %d ms, nor get stuck on them',
    ms => {
      const session = askingSession()
      const count = session.actions.length
      show(session)
      const button = skipToAnswers()
      let at = 0
      while (session.actions.length === count && at < 10_000) {
        wait(ms)
        at += ms
        clickThere(button)
      }
      expect(session.actions.at(-1)).toEqual({ t: 'choose', i: 0 })
      expect(at).toBeGreaterThanOrEqual(2500)
      expect(at).toBeLessThan(3000)
    },
  )

  it('should let a minute pass every second at rest, but not in a menu', () => {
    const session = restingSession()
    const { clock } = session.getState()
    const passed = () => session.getState().clock - clock
    show(session)
    wait(3000)
    expect(passed()).toBe(3)

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    wait(5000)
    expect(passed()).toBe(3)
    fireEvent.click(screen.getByRole('button', { name: 'Back to the ship' }))
    wait(2000)
    expect(passed()).toBe(5)

    act(() => void session.dispatch({ t: 'interact' }))
    wait(5000)
    expect(passed()).toBe(5)
  })

  it('should explain health from the menu and from the bar', () => {
    show(exploringSession())
    const guide = { name: 'How to stay healthy' }
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    fireEvent.click(screen.getByRole('button', guide))
    expect(screen.getByRole('dialog', guide)).toBeInTheDocument()
    fireEvent.keyDown(document.body, { key: 'h' })
    expect(screen.queryByRole('dialog', guide)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Health/ }))
    expect(screen.getByRole('dialog', guide)).toBeInTheDocument()
  })

  it('should give a tip until the player has read it, or the guide', () => {
    show(restingSession())
    const tip = () => screen.queryByText(/A minute goes by every second/)
    expect(tip()).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(tip()).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back to the ship' }))
    expect(tip()).toBeInTheDocument()

    fireEvent.keyDown(document.body, { key: 'h' })
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(tip()).not.toBeInTheDocument()
  })

  it('should show on the map which rooms are still unknown', () => {
    const session = exploringSession()
    show(session)
    fireEvent.click(screen.getByRole('button', { name: /map/i }))
    const { name } = session.getState().ship
    const map = within(screen.getByRole('dialog', { name }))
    expect(map.getByText('Home. Be here by midnight')).toBeInTheDocument()
    expect(map.getByText('Buffet, not seen')).toBeInTheDocument()
  })

  it('should walk at the pace from the menu, on this voyage and the next', () => {
    const session = exploringSession()
    const { unmount } = show(session)
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    const group = screen.getByRole('group', { name: 'Steps per minute' })
    expect(within(group).getByRole('radio', { name: '2' })).toBeChecked()

    fireEvent.click(within(group).getByRole('radio', { name: '4' }))
    expect(session.getState().pace).toBe(4)
    unmount()

    const next = newSession()
    show(next)
    expect(next.getState().pace).not.toBe(4)
    act(() => {
      while (next.getState().dialogue) answer(next)
    })
    expect(next.getState().pace).toBe(4)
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

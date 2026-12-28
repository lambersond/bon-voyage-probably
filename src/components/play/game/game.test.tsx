import { useEffect, type ComponentProps } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import '@/test-utils/client/browser-apis'
import { Game } from './game'
import { GameSession } from '@/game/session'
import {
  answer,
  exploringSession,
  findSomething,
  newSession,
  restingSession,
  takeJacket,
} from '@/test-utils/client/sessions'
import { utcDate } from '@/utils/utc-date'
import type { ShipView } from '../ship-view'

jest.mock('@/lib/auth-client', () => ({}))
// Phaser needs a real canvas. What lies on top of the picture stays, and so
// does the walker, who goes by its frames.
jest.mock('../ship-view', () => ({
  ShipView: ({
    walker,
    children,
    below,
    onReady,
  }: ComponentProps<typeof ShipView>) => {
    useEffect(() => onReady(), [onReady])
    useEffect(() => {
      const timer = setInterval(() => walker.update(10), 10)
      return () => clearInterval(timer)
    }, [walker])
    return (
      <>
        {children}
        {below}
      </>
    )
  },
}))

const show = (session: GameSession, notice?: string) =>
  render(
    <Game
      session={session}
      notice={notice}
      onLeave={jest.fn()}
      onAbandon={jest.fn()}
    />,
  )

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms))

const press = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }))

const restTip = () => screen.queryByText(/A minute goes by every second/)
const waterTip = () => screen.queryByText(/Below 50 water/)
const firstHint = () => screen.queryByText(/Hold the pad to walk/)
const texts = () =>
  screen.getAllByRole('status').filter(({ textContent }) => textContent)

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

const isOnMap = (text: string) => {
  press(/map/i)
  const mark = screen.queryByText(text)
  press('Close')
  return mark !== null
}

/** The banner on the ship says when the picked goal opens. */
const isNamed = () => screen.queryByText(/^now$|^from /) !== null

const openBag = () => {
  fireEvent.keyDown(document.body, { key: 'b' })
  return within(screen.getByRole('dialog', { name: 'Your bag' }))
}

const pickFirstGoal = () => {
  fireEvent.keyDown(document.body, { key: 'l' })
  const list = screen.getByRole('dialog', { name: 'Your list for today' })
  const [first] = within(list).getAllByRole('button', { name: /Still open/ })
  fireEvent.click(first!)
  expect(list).not.toBeInTheDocument()
}

describe('components/play/game', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.useFakeTimers()
  })
  afterEach(() => {
    jest.useRealTimers()
    Reflect.deleteProperty(navigator, 'wakeLock')
  })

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

    press('Menu')
    wait(5000)
    expect(passed()).toBe(3)
    press('Back to the ship')
    wait(2000)
    expect(passed()).toBe(5)

    act(() => void session.dispatch({ t: 'interact' }))
    wait(5000)
    expect(passed()).toBe(5)
  })

  it('should keep the screen on at rest, and only then', () => {
    const request = jest.fn(() => new Promise(() => {}))
    Object.assign(navigator, { wakeLock: { request } })
    const { unmount } = show(exploringSession())
    expect(request).not.toHaveBeenCalled()
    unmount()
    show(restingSession())
    expect(request).toHaveBeenCalledTimes(1)
  })

  it.each<[string, () => void]>([
    ['a key', () => fireEvent.keyDown(document.body, { key: 'h' })],
    ['the tip', () => press(/^More/)],
    ['the health bar', () => press(/^Health/)],
    [
      'the menu',
      () => {
        press('Menu')
        press('How to stay healthy')
      },
    ],
  ])('should explain health by %s, and then need no tip', (_, open) => {
    show(restingSession())
    expect(restTip()).toBeInTheDocument()
    open()
    const guide = { name: 'How to stay healthy' }
    expect(screen.getByRole('dialog', guide)).toBeInTheDocument()
    press('Close')
    expect(screen.queryByRole('dialog', guide)).not.toBeInTheDocument()
    expect(restTip()).not.toBeInTheDocument()
  })

  it('should show one text at a time, and each for long enough', () => {
    show(restingSession())
    expect(restTip()).toBeInTheDocument()
    // After four minutes at rest, there is something to say about it.
    wait(4000)
    expect(texts()).toHaveLength(1)
    expect(restTip()).not.toBeInTheDocument()
    wait(4200)
    expect(restTip()).toBeInTheDocument()
    wait(5000)
    expect(texts()).toHaveLength(0)
  })

  it('should keep the first hints until a message is gone', () => {
    show(exploringSession(), 'Not ranked.')
    expect(firstHint()).not.toBeInTheDocument()
    wait(4200)
    expect(firstHint()).toBeInTheDocument()
  })

  it('should give no tip in a countdown, and no hints beside a tip', () => {
    const session = exploringSession()
    const state = session.getState()
    const thirsty = { ...state, stats: { ...state.stats, hydration: 40 } }
    const urgent = { label: 'Get to a toilet', minutesLeft: 9 }
    const getState = jest.spyOn(session, 'getState')
    getState.mockReturnValue({ ...thirsty, urgent })
    const { unmount } = show(session)
    expect(waterTip()).not.toBeInTheDocument()
    expect(firstHint()).toBeInTheDocument()
    unmount()
    getState.mockReturnValue(thirsty)
    show(session)
    expect(waterTip()).toBeInTheDocument()
    expect(firstHint()).not.toBeInTheDocument()
  })

  it('should show on the map which rooms are still unknown', () => {
    const session = exploringSession()
    show(session)
    fireEvent.click(screen.getByRole('button', { name: /map/i }))
    const { name } = session.getState().ship
    const map = within(screen.getByRole('dialog', { name }))
    expect(map.getByText('Home. Be here by midnight')).toBeInTheDocument()
    expect(map.getByText('Buffet, not seen yet')).toBeInTheDocument()
  })

  it('should show what is in the bag', () => {
    const session = exploringSession()
    show(session)
    expect(openBag().getByText(/is empty/)).toBeVisible()
    press('Close')

    act(() => takeJacket(session))
    expect(openBag().getByText('Life jacket')).toBeVisible()
  })

  it.each([
    ['the bar at the top', 'Your bag: 0'],
    ['the strip beside the ship', /^Your bag.*empty/],
  ])('should open the bag from %s', (_, name) => {
    show(exploringSession())
    press(name)
    expect(screen.getByRole('dialog', { name: 'Your bag' })).toBeVisible()
  })

  it('should explain the bag after the first find', () => {
    const session = exploringSession()
    findSomething(session)
    show(session)
    expect(screen.getByText(/something sticky, metal/)).toBeVisible()
    press('More (B)')
    expect(screen.getByRole('dialog', { name: 'Your bag' })).toBeVisible()
    press('Close')
    expect(screen.queryByText(/something sticky, metal/)).toBeNull()
  })

  it('should show the way to a goal until it is picked again', () => {
    show(exploringSession())
    expect([isOnMap('GO'), isNamed()]).toEqual([false, false])
    pickFirstGoal()
    expect([isOnMap('GO'), isNamed()]).toEqual([true, true])
    pickFirstGoal()
    expect([isOnMap('GO'), isNamed()]).toEqual([false, false])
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

  it('should keep the pace of a test apart from the one of a real voyage', () => {
    const info = { seed: 'deck', mode: 'test', date: utcDate() } as const
    const test = new GameSession(info)
    while (test.getState().dialogue) answer(test)
    const { unmount } = show(test)
    press('Menu')
    fireEvent.click(screen.getByRole('radio', { name: '4' }))
    unmount()

    const real = exploringSession()
    show(real).unmount()
    expect(real.getState().pace).toBe(2)
    show(test)
    expect(test.getState().pace).toBe(4)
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

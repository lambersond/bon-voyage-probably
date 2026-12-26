import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/test-utils/client/browser-apis'
import { EndScreen } from './end-screen'
import { SHEETS } from '@/game/atlas'
import { GameSession } from '@/game/session'
import { retryDelivery, type Delivery } from '@/game/voyage'
import { authClient } from '@/lib/auth-client'
import { makeResult } from '@/test-utils/client/results'
import type { ItemId, RunResult } from '@/core'
import type { FinishRunResponse, RunMode } from '@/types/api'

jest.mock('@/lib/auth-client', () => ({
  authClient: { useSession: jest.fn() },
}))
jest.mock('@/game/voyage', () => ({ retryDelivery: jest.fn() }))

const mockUseSession = jest.mocked(authClient.useSession) as jest.Mock

const setUp = ({
  result = makeResult(),
  delivery = { kind: 'sending' },
  bag = [],
  mode = 'daily',
  player = { isAnonymous: false, username: 'deckhand' },
}: {
  result?: RunResult
  delivery?: Delivery
  bag?: ItemId[]
  mode?: RunMode
  player?: { isAnonymous: boolean; username?: string }
} = {}) => {
  mockUseSession.mockReturnValue({ data: { user: player } })
  const onAgain = jest.fn()
  const onTitle = jest.fn()
  const session = new GameSession({
    runId: 'run-1',
    seed: 'deck',
    mode,
    date: '2030-05-01',
  })
  const state = { ...session.getState(), bag }
  jest.spyOn(session, 'getState').mockReturnValue(state)
  render(
    <EndScreen
      session={session}
      result={result}
      delivery={delivery}
      onAgain={onAgain}
      onTitle={onTitle}
    />,
  )
  return { onAgain, onTitle }
}

const sent = (changes: Partial<FinishRunResponse>): Delivery => ({
  kind: 'sent',
  response: { result: makeResult(), unlocked: [], ...changes },
})

describe('components/play/end-screen', () => {
  it('should show the bill and move the focus to the headline', () => {
    setUp()

    expect(screen.getByRole('heading', { name: 'You made it' })).toHaveFocus()
    expect(
      screen.getByText('The ship is sorry you noticed.'),
    ).toBeInTheDocument()
    expect(screen.getByText('1,234')).toBeInTheDocument()
    expect(screen.getByText('Money left').nextSibling?.nextSibling).toBe(
      screen.getByText('234'),
    )
    expect(screen.getByText(/^Sending your bill/)).toBeInTheDocument()
  })

  it.each([
    { outcome: 'survived' as const, name: 'Came home with you' },
    { outcome: 'died' as const, name: 'Found in your bag' },
  ])('should show what is left in the bag: $outcome', ({ outcome, name }) => {
    setUp({ bag: ['lobster', 'slipper'], result: makeResult({ outcome }) })
    const heading = screen.getByRole('heading', { name })
    expect(heading.nextSibling).toHaveTextContent('Singing lobsterSlipper')
  })

  it('should say nothing about an empty bag', () => {
    setUp()
    expect(screen.queryByText(/Came home|Found in/)).not.toBeInTheDocument()
  })

  it('should name the cause of death', () => {
    setUp({ result: makeResult({ outcome: 'died', cause: 'iceberg' }) })
    expect(screen.getByText('Died: Iceberg')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'You have checked out' }),
    ).toBeInTheDocument()
  })

  it('should show what has become of someone who likes it there', () => {
    setUp({ result: makeResult({ outcome: 'died', cause: 'satisfied' }) })
    const bill = screen.getByText('Died: Customer satisfaction')
    const portrait = bill.closest('section')!.querySelector('.pixelated')
    expect(portrait).toHaveStyle({
      backgroundImage: `url(${SHEETS.zombies.url})`,
    })
  })

  it.each([
    { mode: 'daily' as const, words: 'today', href: '/leaderboard' },
    {
      mode: 'free' as const,
      words: 'of all time',
      href: '/leaderboard?board=all',
    },
  ])('should show the $mode rank', ({ mode, words, href }) => {
    setUp({ mode, delivery: sent({ rank: 7 }) })
    expect(screen.getByText('7').closest('p')).toHaveTextContent(
      `Your best voyage is number 7 ${words}.`,
    )
    expect(screen.getByRole('link', { name: 'See the board' })).toHaveAttribute(
      'href',
      href,
    )
  })

  it('should name the day of a daily voyage that ended after midnight', () => {
    setUp({ delivery: sent({ rank: 1, dailyDate: '2030-05-01' }) })
    expect(screen.getByText('1').closest('p')).toHaveTextContent(
      'Your best voyage is number 1 on the board for 1 May 2030.',
    )
    expect(screen.getByRole('link', { name: 'See the board' })).toHaveAttribute(
      'href',
      '/leaderboard?date=2030-05-01',
    )
  })

  it.each([
    { isAnonymous: true, name: 'Make an account' },
    { isAnonymous: false, name: 'Choose a name' },
  ])('should lead to "$name" those who are not ranked', player => {
    setUp({ delivery: sent({}), player })
    expect(screen.queryByText(/Your best voyage/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: player.name })).toHaveAttribute(
      'href',
      '/account',
    )
  })

  it('should not ask who is playing while the server has no score', () => {
    setUp({ delivery: { kind: 'unsent', retry: false, message: 'A test.' } })
    expect(mockUseSession).not.toHaveBeenCalled()
  })

  it('should not ask those who have a name for one', () => {
    setUp({ delivery: sent({ rank: 7 }) })
    expect(
      screen.queryByRole('link', { name: /account|name/ }),
    ).not.toBeInTheDocument()
  })

  it('should list only the badges that are new', () => {
    setUp({ delivery: sent({ unlocked: ['survivor'] }) })
    expect(screen.getByText('New badges')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('should offer to send again only when that can help', async () => {
    const user = userEvent.setup()
    setUp({ delivery: { kind: 'unsent', retry: true, message: 'No line.' } })
    expect(screen.getByText('Score, not ranked')).toBeInTheDocument()
    expect(screen.getByText(/No line\./)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Send again' }))
    expect(retryDelivery).toHaveBeenCalledTimes(1)
  })

  it('should not offer to send a voyage that is final', () => {
    setUp({ delivery: { kind: 'unsent', retry: false, message: 'Late.' } })
    expect(
      screen.queryByRole('button', { name: 'Send again' }),
    ).not.toBeInTheDocument()
  })

  it('should lead back aboard and to the title', async () => {
    const user = userEvent.setup()
    const { onAgain, onTitle } = setUp()
    await user.click(screen.getByRole('button', { name: 'Sail again' }))
    await user.click(screen.getByRole('button', { name: 'Title screen' }))
    expect(onAgain).toHaveBeenCalledTimes(1)
    expect(onTitle).toHaveBeenCalledTimes(1)
  })
})

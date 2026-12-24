import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/test-utils/client/browser-apis'
import { PlayScreen } from '../play-screen'
import { RULES_VERSION } from '@/core'
import { getVoyage, leaveVoyage } from '@/game/voyage'
import { answer, playOut } from '@/test-utils/client/sessions'
import type { Walker } from '@/game/walker'

const mockPush = jest.fn()
const mockFetch = jest.fn()
const mockDeck: { walker?: Walker } = {}

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))
jest.mock('@/lib/auth-client', () => ({
  authClient: { useSession: () => ({ data: undefined }) },
  ensurePlayer: () => Promise.resolve(),
}))
// jsdom has no WebGL. This deck is ready at once and draws nothing.
jest.mock('@/game/deck/deck-scene', () => ({
  mountDeck: (
    _: unknown,
    { walker, onReady }: { walker: Walker; onReady: () => void },
  ) => {
    mockDeck.walker = walker
    onReady()
    return { scene: {}, destroy: () => {} }
  },
}))

/** What a frame of the real deck does with the input. */
const nextFrame = () => act(() => mockDeck.walker?.update(16))

const session = () => {
  const voyage = getVoyage()
  if (voyage.status !== 'playing') throw new Error(voyage.status)
  return voyage.session
}

/** The server: hands out one ship, then ranks whatever comes back. */
const serve = (url: string) => {
  const body = url.endsWith('/finish')
    ? {
        result: {
          outcome: 'survived',
          score: 4321,
          breakdown: [],
          goalsDone: 0,
          epitaph: 'Checked by the shore office.',
        },
        unlocked: ['survivor'],
        rank: 3,
      }
    : {
        runId: 'run-1',
        seed: 'deck',
        mode: 'free',
        rulesVersion: RULES_VERSION,
      }
  return Promise.resolve({ ok: true, json: () => Promise.resolve(body) })
}

describe('components/play', () => {
  beforeEach(() => {
    localStorage.clear()
    leaveVoyage()
    globalThis.fetch = mockFetch.mockImplementation(serve)
    AbortSignal.timeout = () => new AbortController().signal
  })

  it('should go from the title through the day to the final bill', async () => {
    const user = userEvent.setup()
    render(<PlayScreen />)

    await user.click(
      await screen.findByRole('button', { name: /^Free voyage/ }),
    )
    expect(
      await screen.findByRole('button', { name: /Skip|Next|OK/ }),
    ).toBeInTheDocument()
    expect(screen.getByRole('meter', { name: /Health/ })).toBeInTheDocument()

    act(() => {
      while (session().getState().phase === 'dialogue') answer(session())
    })
    const { clock } = session().getState()
    await user.click(screen.getByTitle(/^Let five minutes pass/))
    nextFrame()
    expect(session().getState().clock).toBe(clock + 5)

    act(() => playOut(session()))

    expect(
      await screen.findByText('Checked by the shore office.'),
    ).toBeInTheDocument()
    expect(screen.getByText('4,321')).toBeInTheDocument()
    expect(screen.getByText(/Your best voyage is number/)).toBeInTheDocument()
    expect(mockFetch).toHaveBeenCalledTimes(2)
  })

  it('should keep the voyage when the player leaves from the menu', async () => {
    const user = userEvent.setup()
    render(<PlayScreen />)
    await user.click(
      await screen.findByRole('button', { name: /^Free voyage/ }),
    )
    await user.click(await screen.findByRole('button', { name: 'Menu' }))
    await user.click(screen.getByRole('button', { name: /title/i }))

    expect(mockPush).toHaveBeenLastCalledWith('/')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^Resume/ })).toBeVisible(),
    )
    await user.click(screen.getByRole('button', { name: /^Free voyage/ }))
    expect(screen.getByText(/You are still aboard/)).toBeInTheDocument()
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})

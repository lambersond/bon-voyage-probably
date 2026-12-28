import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@/test-utils/client/browser-apis'
import { PlayScreen } from '../play-screen'
import { TestMenu, TitleScreen } from '@/components/title-screen'
import { RULES_VERSION } from '@/core'
import { GameSession } from '@/game/session'
import { getVoyage, leaveVoyage } from '@/game/voyage'
import { saveVoyage } from '@/game/voyage/storage'
import { answer, playOut } from '@/test-utils/client/sessions'
import { utcDate } from '@/utils/utc-date'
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
    render(
      <PlayScreen>
        <TitleScreen />
      </PlayScreen>,
    )

    await user.click(
      await screen.findByRole('button', { name: /^Random voyage/ }),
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
    render(
      <PlayScreen>
        <TitleScreen />
      </PlayScreen>,
    )
    await user.click(
      await screen.findByRole('button', { name: /^Random voyage/ }),
    )
    await user.click(await screen.findByRole('button', { name: 'Menu' }))
    await user.click(screen.getByRole('button', { name: /title/i }))

    expect(mockPush).toHaveBeenLastCalledWith('/')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^Resume/ })).toBeVisible(),
    )
    await user.click(screen.getByRole('button', { name: /^Random voyage/ }))
    expect(screen.getByText(/You're still aboard/)).toBeInTheDocument()
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it.each([
    { mode: 'free' as const, menu: <TitleScreen /> },
    { mode: 'test' as const, menu: <TestMenu /> },
  ])(
    'should take back the offer to resume a voyage that is over: $mode',
    async ({ mode, menu }) => {
      const user = userEvent.setup()
      const info = { seed: 'deck', mode, date: utcDate() }
      saveVoyage(new GameSession(info).toSaved())
      render(menu)
      const resume = await screen.findByRole('button', { name: /^Resume/ })
      // Somebody plays it to the end in another tab.
      localStorage.clear()
      await user.click(resume)
      expect(resume).not.toBeInTheDocument()
      expect(mockPush).not.toHaveBeenCalled()
    },
  )

  it('should put a tester on another ship each time, and tell nobody', async () => {
    const user = userEvent.setup()
    render(
      <PlayScreen isTest>
        <TestMenu ship='deck' />
      </PlayScreen>,
    )
    await user.click(screen.getByRole('button', { name: /^Ship deck/ }))
    await user.click(await screen.findByRole('button', { name: 'Menu' }))
    expect(screen.getByText(/a test, on ship deck\./)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /title/i }))
    await user.click(screen.getByRole('button', { name: /^Random ship/ }))
    expect(screen.getByRole('dialog')).toHaveTextContent(
      'will replace that one',
    )
    await user.click(screen.getByRole('button', { name: 'Never mind' }))
    await user.click(screen.getByRole('button', { name: /^Resume/ }))
    expect(session().info.seed).toBe('deck')

    act(() => playOut(session()))
    expect(screen.getByText(/a test, on ship deck\./)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Same ship again' }))
    expect(session().info.seed).toBe('deck')
    expect(session().getState().phase).not.toBe('ended')
    act(() => playOut(session()))
    await user.click(screen.getByRole('button', { name: 'Sail again' }))
    expect(session().info).toMatchObject({
      mode: 'test',
      seed: expect.stringMatching(/^[\da-f]{8}$/),
    })
    expect(mockFetch).not.toHaveBeenCalled()
    expect(mockPush).not.toHaveBeenCalled()
  })
})

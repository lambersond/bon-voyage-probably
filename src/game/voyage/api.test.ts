import { requestRun, sendRun } from './api'
import { ensurePlayer } from '@/lib/auth-client'

jest.mock('@/lib/auth-client', () => ({ ensurePlayer: jest.fn() }))

const mockEnsurePlayer = jest.mocked(ensurePlayer)
const mockFetch = jest.fn()

const answer = (ok: boolean, body: unknown) =>
  mockFetch.mockResolvedValue({ ok, json: () => Promise.resolve(body) })

describe('game/voyage/api', () => {
  beforeEach(() => {
    globalThis.fetch = mockFetch
    // jsdom has no AbortSignal.timeout.
    AbortSignal.timeout = () => new AbortController().signal
    mockEnsurePlayer.mockReset().mockResolvedValue()
  })

  it('should sign in before it asks for a run', async () => {
    answer(true, { runId: 'r' })
    mockEnsurePlayer.mockImplementation(async () => {
      expect(mockFetch).not.toHaveBeenCalled()
    })

    await expect(requestRun('daily')).resolves.toEqual({ runId: 'r' })
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/runs',
      expect.objectContaining({ method: 'POST', body: '{"mode":"daily"}' }),
    )
  })

  it('should not ask for a run when signing in fails', async () => {
    mockEnsurePlayer.mockRejectedValue(new Error('no'))
    await expect(requestRun('free')).rejects.toMatchObject({ code: 'offline' })
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('should say so when the server takes no more guests', async () => {
    mockEnsurePlayer.mockRejectedValue(new Error('no', { cause: 429 }))
    await expect(requestRun('free')).rejects.toMatchObject({
      code: 'too_many_guests',
      message: 'Too many new guests. Try later.',
    })
  })

  it('should pass on what the server says is wrong', async () => {
    answer(false, { error: { code: 'bad_log', message: 'Odd log.' } })
    await expect(
      sendRun('a/b', { log: 'x', rulesVersion: 1 }),
    ).rejects.toMatchObject({ code: 'bad_log', message: 'Odd log.' })
    expect(mockFetch.mock.calls[0][0]).toBe('/api/runs/a%2Fb/finish')
  })

  it.each(['null', '{}', '"text"'])(
    'should blame the server for an error it cannot read: %s',
    async text => {
      answer(false, JSON.parse(text))
      await expect(
        sendRun('r', { log: 'x', rulesVersion: 1 }),
      ).rejects.toMatchObject({ code: 'server_error' })
    },
  )

  it('should call it offline when no answer comes back', async () => {
    mockFetch.mockRejectedValue(new TypeError('network'))
    await expect(
      sendRun('r', { log: 'x', rulesVersion: 1 }),
    ).rejects.toMatchObject({ code: 'offline' })
  })
})

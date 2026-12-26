import { RequestError, requestRun, sendRun } from './api'
import { deliver } from './delivery'
import { loadUnsent, putUnsent } from './storage'
import { RULES_VERSION } from '@/core'
import { ensurePlayer } from '@/lib/auth-client'
import { makeResult, makeUnsent } from '@/test-utils/client/results'
import type { ApiErrorCode } from '@/types/api'

jest.mock('@/lib/auth-client', () => ({ ensurePlayer: jest.fn() }))
jest.mock('./api', () => ({
  RequestError:
    jest.requireActual<typeof import('./api')>('./api').RequestError,
  requestRun: jest.fn(),
  sendRun: jest.fn(),
}))

const { requestRun: realRequestRun } =
  jest.requireActual<typeof import('./api')>('./api')
const mockRequestRun = jest.mocked(requestRun)
const mockSendRun = jest.mocked(sendRun)
const response = { result: makeResult(), unlocked: [] }

const run = (seed: string) => ({
  runId: 'late-run',
  seed,
  mode: 'daily' as const,
  rulesVersion: RULES_VERSION,
})

describe('game/voyage/delivery', () => {
  beforeEach(() => {
    localStorage.clear()
    mockRequestRun.mockReset()
    mockSendRun.mockReset().mockResolvedValue(response)
  })

  it('should send the log and then forget the voyage', async () => {
    const voyage = makeUnsent()
    putUnsent(voyage)

    await expect(deliver(voyage.id)).resolves.toEqual({
      kind: 'sent',
      response,
    })

    expect(mockSendRun).toHaveBeenCalledWith('run-1', {
      log: voyage.log,
      rulesVersion: RULES_VERSION,
    })
    expect(loadUnsent()).toEqual([])
  })

  it('should send once when asked twice at the same time', async () => {
    putUnsent(makeUnsent())
    await Promise.all([deliver('voyage-1'), deliver('voyage-1')])
    expect(mockSendRun).toHaveBeenCalledTimes(1)
  })

  it.each<ApiErrorCode | 'offline'>(['offline', 'not_signed_in', 'not_found'])(
    'should keep the voyage for later after "%s"',
    async code => {
      putUnsent(makeUnsent())
      mockSendRun.mockRejectedValue(new RequestError(code, 'No.'))

      await expect(deliver('voyage-1')).resolves.toMatchObject({
        kind: 'unsent',
        retry: true,
      })
      expect(loadUnsent()).toHaveLength(1)
    },
  )

  it.each<ApiErrorCode>(['bad_log', 'run_expired', 'rules_changed'])(
    'should give up after "%s"',
    async code => {
      putUnsent(makeUnsent())
      mockSendRun.mockRejectedValue(new RequestError(code, 'Never.'))

      await expect(deliver('voyage-1')).resolves.toEqual({
        kind: 'unsent',
        retry: false,
        message: 'Never.',
      })
      expect(loadUnsent()).toEqual([])
    },
  )

  it('should get a run for a daily voyage that began offline', async () => {
    putUnsent(makeUnsent({ runId: undefined, mode: 'daily', seed: 'today' }))
    mockRequestRun.mockResolvedValue(run('today'))

    await expect(deliver('voyage-1')).resolves.toMatchObject({ kind: 'sent' })
    expect(mockSendRun).toHaveBeenCalledWith('late-run', expect.anything())
  })

  it('should keep it while the server takes no more guests', async () => {
    putUnsent(makeUnsent({ runId: undefined, mode: 'daily' }))
    mockRequestRun.mockImplementation(realRequestRun)
    const reason = { code: 'too_many_guests', message: 'Too many. Try later.' }
    jest
      .mocked(ensurePlayer)
      .mockRejectedValueOnce(new Error('no', { cause: { error: reason } }))

    await expect(deliver('voyage-1')).resolves.toEqual({
      kind: 'unsent',
      retry: true,
      message: 'Too many. Try later.',
    })
    expect(loadUnsent()).toHaveLength(1)
  })

  it.each([
    ['a free voyage that began offline', { runId: undefined }],
    [
      'a daily voyage of another day',
      { runId: undefined, mode: 'daily' as const, date: '2001-01-01' },
    ],
    ['older rules', { rulesVersion: RULES_VERSION - 1 }],
  ])('should give up on %s without asking the server', async (_, changes) => {
    putUnsent(makeUnsent(changes))

    await expect(deliver('voyage-1')).resolves.toMatchObject({
      kind: 'unsent',
      retry: false,
    })
    expect(mockRequestRun).not.toHaveBeenCalled()
    expect(mockSendRun).not.toHaveBeenCalled()
    expect(loadUnsent()).toEqual([])
  })

  it('should give up when the daily ship is a different one', async () => {
    putUnsent(makeUnsent({ runId: undefined, mode: 'daily', seed: 'old' }))
    mockRequestRun.mockResolvedValue(run('new'))

    await expect(deliver('voyage-1')).resolves.toMatchObject({ retry: false })
    expect(mockSendRun).not.toHaveBeenCalled()
  })

  it('should say so when there is nothing to send', async () => {
    await expect(deliver('gone')).resolves.toMatchObject({
      kind: 'unsent',
      retry: false,
    })
  })
})

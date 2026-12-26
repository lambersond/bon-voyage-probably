import { RequestError, requestRun, sendRun } from './api'
import { loadUnsent, loadVoyage, saveVoyage } from './storage'
import {
  abandonVoyage,
  forgetVoyages,
  getVoyage,
  leaveVoyage,
  resumeVoyage,
  retryDelivery,
  savedVoyage,
  startTestVoyage,
  startVoyage,
} from './voyage'
import { RUN_LIFETIME_MS } from '@/constants/run'
import { dailySeed, RULES_VERSION } from '@/core'
import { makeResult } from '@/test-utils/client/results'
import { newSession, playOut } from '@/test-utils/client/sessions'
import { utcDate } from '@/utils/utc-date'
import type { StartRunResponse } from '@/types/api'

jest.mock('@/lib/auth-client', () => ({ ensurePlayer: jest.fn() }))
jest.mock('./api', () => ({
  RequestError:
    jest.requireActual<typeof import('./api')>('./api').RequestError,
  requestRun: jest.fn(),
  sendRun: jest.fn(),
}))

const mockRequestRun = jest.mocked(requestRun)
const mockSendRun = jest.mocked(sendRun)
const run: StartRunResponse = {
  runId: 'run-1',
  seed: 'deck',
  mode: 'free',
  rulesVersion: RULES_VERSION,
}

/** The voyage under way. Fails if there is none. */
const playing = () => {
  const voyage = getVoyage()
  if (voyage.status !== 'playing') throw new Error(voyage.status)
  return voyage
}

describe('game/voyage', () => {
  beforeEach(() => {
    leaveVoyage()
    localStorage.clear()
    mockRequestRun.mockReset().mockResolvedValue(run)
    mockSendRun
      .mockReset()
      .mockResolvedValue({ result: makeResult(), unlocked: ['soap'] })
  })

  it('should play the ship the server hands out, and save it', async () => {
    const boarding = startVoyage('free')
    expect(getVoyage()).toEqual({ status: 'boarding', mode: 'free' })
    await boarding

    expect(playing().notice).toBeUndefined()
    expect(playing().session.info).toMatchObject({
      runId: 'run-1',
      seed: 'deck',
    })
    expect(loadVoyage()).toMatchObject({ runId: 'run-1' })
  })

  it('should start without the server, on the same daily ship', async () => {
    mockRequestRun.mockRejectedValue(new RequestError('offline', 'x'))
    await startVoyage('daily')

    expect(playing().session.info).toMatchObject({
      runId: undefined,
      seed: dailySeed(utcDate()),
    })
    expect(playing().notice).toMatch(/Your score is sent at the end/)

    leaveVoyage()
    expect(resumeVoyage()).toBe(true)
    expect(playing().notice).toBeUndefined()
  })

  it('should say that a free voyage without the server cannot count', async () => {
    mockRequestRun.mockRejectedValue(new RequestError('offline', 'x'))
    await startVoyage('free')
    expect(playing().notice).toMatch(/^Not ranked: the ship cannot reach/)
  })

  it('should not promise to send a daily voyage from the wrong address', async () => {
    mockRequestRun.mockRejectedValue(
      new RequestError('bad_origin', 'Only at that address.'),
    )
    await startVoyage('daily')
    expect(playing().notice).toBe('Not ranked: Only at that address.')
  })

  it('should say why the server refused, or that the game is old', async () => {
    mockRequestRun.mockRejectedValue(
      new RequestError('too_many_runs', 'Too many voyages.'),
    )
    await startVoyage('free')
    expect(playing().notice).toBe('Not ranked: Too many voyages.')

    mockRequestRun.mockResolvedValue({ ...run, rulesVersion: 0 })
    await startVoyage('daily')
    expect(playing().notice).toMatch(/Reload the page/)
    expect(playing().session.info.runId).toBeUndefined()

    leaveVoyage()
    resumeVoyage()
    expect(playing().notice).toMatch(/^Not ranked/)
  })

  it('should not come back after the player left while boarding', async () => {
    const boarding = startVoyage('free')
    leaveVoyage()
    await boarding
    expect(getVoyage()).toEqual({ status: 'idle' })
  })

  it('should resume where the player left', async () => {
    mockRequestRun.mockRejectedValue(new RequestError('offline', 'x'))
    await startVoyage('free')
    const { session } = playing()
    session.dispatch({ t: 'advance' })
    leaveVoyage()

    expect(savedVoyage()?.state).toEqual(session.getState())
    expect(resumeVoyage()).toBe(true)
    expect(playing().session.getState()).toEqual(session.getState())
    expect(playing().notice).toMatch(/does not know this ship/)
  })

  it('should keep a test and the real voyage apart', async () => {
    await startVoyage('free')
    startTestVoyage('other')
    expect(savedVoyage()?.state.seed).toBe('deck')
    expect(savedVoyage(true)?.state.seed).toBe('other')

    expect(resumeVoyage()).toBe(true)
    expect(playing().session.info.seed).toBe('deck')
    expect(resumeVoyage(true)).toBe(true)
    expect(playing().session.info.seed).toBe('other')
    expect(playing().notice).toBeUndefined()

    abandonVoyage()
    expect(resumeVoyage(true)).toBe(false)
    expect(resumeVoyage()).toBe(true)
  })

  it('should give each tester another ship, and never send it', () => {
    startTestVoyage()
    const first = playing().session
    startTestVoyage()
    const { session } = playing()
    expect(session.info.seed).not.toBe(first.info.seed)

    playOut(session)
    expect(getVoyage()).toMatchObject({
      status: 'ended',
      delivery: { kind: 'unsent', retry: false },
    })
    expect(loadUnsent()).toEqual([])
    expect(mockRequestRun).not.toHaveBeenCalled()
  })

  it('should warn when a voyage is too old to be ranked', async () => {
    await startVoyage('free')
    leaveVoyage()
    resumeVoyage()
    expect(playing().notice).toBeUndefined()
    leaveVoyage()

    const startedAt = Date.now() - RUN_LIFETIME_MS - 1000
    saveVoyage({ ...loadVoyage()!, startedAt })
    resumeVoyage()
    expect(playing().notice).toMatch(/more than a day old/)
  })

  it('should drop a save that no longer fits the rules', () => {
    const saved = { ...newSession().toSaved(), rulesVersion: 0 }
    saveVoyage(saved)
    expect(savedVoyage()).toBeUndefined()
    expect(loadVoyage()).toBeUndefined()
    expect(resumeVoyage()).toBe(false)
  })

  it('should not rank a voyage that was abandoned', async () => {
    await startVoyage('free')
    abandonVoyage()

    expect(getVoyage()).toMatchObject({
      status: 'ended',
      result: { outcome: 'abandoned' },
      delivery: { kind: 'unsent', retry: false },
    })
    expect(loadVoyage()).toBeUndefined()
    expect(loadUnsent()).toEqual([])
  })

  it('should forget all of them when the account is gone', async () => {
    mockSendRun.mockRejectedValue(new RequestError('offline', 'No line.'))
    await startVoyage('free')
    playOut(playing().session)
    await startVoyage('free')
    startTestVoyage('deck')
    expect(loadUnsent()).toHaveLength(1)

    forgetVoyages()
    expect(savedVoyage()).toBeUndefined()
    expect(savedVoyage(true)).toBeUndefined()
    expect(loadUnsent()).toEqual([])
  })

  it('should send a finished voyage and show the score of the server', async () => {
    await startVoyage('free')
    playOut(playing().session)
    expect(getVoyage()).toMatchObject({
      status: 'ended',
      delivery: { kind: 'sending' },
    })
    expect(loadUnsent()).toHaveLength(1)
    expect(loadVoyage()).toBeUndefined()

    await retryDelivery()

    expect(mockSendRun).toHaveBeenCalledTimes(1)
    expect(getVoyage()).toMatchObject({
      result: { score: 1234 },
      delivery: { kind: 'sent', response: { unlocked: ['soap'] } },
    })
    expect(loadUnsent()).toEqual([])
  })

  it('should keep a finished voyage until it can be sent', async () => {
    mockSendRun.mockRejectedValue(new RequestError('offline', 'No line.'))
    await startVoyage('free')
    playOut(playing().session)
    await retryDelivery()
    expect(getVoyage()).toMatchObject({
      delivery: { kind: 'unsent', retry: true, message: 'No line.' },
    })
    expect(loadUnsent()).toHaveLength(1)

    mockSendRun.mockResolvedValue({ result: makeResult(), unlocked: [] })
    await retryDelivery()
    expect(getVoyage()).toMatchObject({ delivery: { kind: 'sent' } })
  })
})

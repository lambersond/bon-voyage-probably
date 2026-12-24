import { randomBytes } from 'node:crypto'
import * as achievementRepository from '../achievement/achievement-repository'
import { HOUR_MS } from '../constants'
import { getDb } from '../db'
import { ApiError } from '../http'
import { leaderboardService } from '../leaderboard'
import { rateLimitService } from '../rate-limit'
import { ACHIEVEMENTS, RULES_VERSION, dailySeed, replay } from '../rules'
import {
  MAX_ADDRESS_STARTS_PER_HOUR,
  MAX_ATTEMPTS,
  MAX_STARTS_PER_HOUR,
} from './constants'
import * as repository from './run-repository'
import { isTooOld, runsToExpire } from './utils'
import { utcDate } from '@/utils/utc-date'
import type { CheckedLog, Run } from './types'
import type {
  FinishRunRequest,
  FinishRunResponse,
  RunMode,
  StartRunResponse,
} from '@/types/api'

const notSignedIn = () =>
  new ApiError(401, 'not_signed_in', 'Sign in or play as a guest first.')
const notFound = () => new ApiError(404, 'not_found', 'No such voyage.')
const expired = () =>
  new ApiError(410, 'run_expired', 'That voyage has already sailed.')
const rulesChanged = () =>
  new ApiError(409, 'rules_changed', 'The game was updated. Reload to play.')
const badLog = () =>
  new ApiError(400, 'bad_log', 'This voyage does not add up.')
const tooManyAttempts = () =>
  new ApiError(429, 'too_many_attempts', 'This voyage could not be checked.')
const tooManyRuns = () =>
  new ApiError(
    429,
    'too_many_runs',
    'That is a lot of cruises. Take a break and try again later.',
    { 'Retry-After': '600' },
  )

export async function startRun(
  userId: string,
  mode: RunMode,
  address: string,
): Promise<StartRunResponse> {
  const isAllowed = await rateLimitService.allow(`${address}|/api/runs`, {
    max: MAX_ADDRESS_STARTS_PER_HOUR,
    windowMs: HOUR_MS,
  })
  if (!isAllowed) throw tooManyRuns()

  const db = await getDb()
  return db.transaction(async tx => {
    // Locking the player makes simultaneous starts count each other.
    const exists = await repository.lockPlayer(tx, userId)
    if (!exists) throw notSignedIn()

    const now = Date.now()
    const anHourAgo = new Date(now - HOUR_MS)
    const starts = await repository.countStartsSince(tx, userId, anHourAgo)
    if (starts >= MAX_STARTS_PER_HOUR) throw tooManyRuns()

    const open = await repository.findOpen(tx, userId)
    await repository.expire(tx, runsToExpire(open, now))

    const today = utcDate(new Date(now))
    const seed =
      mode === 'daily' ? dailySeed(today) : randomBytes(9).toString('base64url')
    const runId = await repository.create(tx, {
      userId,
      mode,
      seed,
      dailyDate: mode === 'daily' ? today : undefined,
      rulesVersion: RULES_VERSION,
      startedAt: new Date(now),
    })
    return { runId, seed, mode, rulesVersion: RULES_VERSION }
  })
}

/** The response for a finished run, the same every time it is asked for. */
async function toResponse(done: Run): Promise<FinishRunResponse> {
  if (!done.result) throw new Error('A finished run has no result.')
  const [unlocks, rank] = await Promise.all([
    achievementRepository.findIdsByRun(done.userId, done.id),
    leaderboardService.getRank(done.userId, done.dailyDate ?? undefined),
  ])
  const earned = new Set(unlocks)
  return {
    result: done.result,
    unlocked: ACHIEVEMENTS.map(({ id }) => id).filter(id => earned.has(id)),
    rank,
    dailyDate: done.dailyDate ?? undefined,
  }
}

/** Turns away a run that is too old or that other rules would judge. */
async function assertPlayable(
  { id, startedAt, rulesVersion }: Run,
  sentVersion: number,
) {
  if (isTooOld(startedAt, Date.now())) {
    await repository.expire(await getDb(), [id])
    throw expired()
  }
  if (sentVersion !== RULES_VERSION || rulesVersion !== RULES_VERSION) {
    throw rulesChanged()
  }
}

/** Plays the log again. The score comes from here, never from the browser. */
function check(seed: string, log: string): CheckedLog {
  const { ok, result, achievements } = replay(seed, log)
  if (!ok || !result) throw badLog()
  const known = new Set(ACHIEVEMENTS.map(({ id }) => id))
  const earned = new Set(achievements)
  return { result, achievements: [...earned].filter(id => known.has(id)) }
}

/**
 * Saves the result if the run is still open and still belongs to this player.
 * Otherwise another request got there first, or the run moved to an account.
 */
async function save(id: string, userId: string, checked: CheckedLog) {
  const db = await getDb()
  await db.transaction(async tx => {
    await repository.lockPlayer(tx, userId)
    const now = new Date()
    const saved = await repository.finish(tx, id, userId, checked, now)
    if (!saved) return
    await achievementRepository.unlock(tx, {
      userId,
      runId: id,
      achievementIds: checked.achievements,
      unlockedAt: now,
    })
  })
}

export async function finishRun(
  userId: string,
  id: string,
  { log, rulesVersion }: FinishRunRequest,
): Promise<FinishRunResponse> {
  const current = await repository.findById(id)
  if (current?.userId !== userId) throw notFound()
  if (current.status === 'finished') return toResponse(current)
  if (current.status === 'expired') throw expired()
  await assertPlayable(current, rulesVersion)

  // Replaying costs CPU time, so each run only gets a few tries.
  const allowed = await repository.countAttempt(id, MAX_ATTEMPTS)
  if (!allowed) {
    const latest = await repository.findById(id)
    if (latest?.status === 'finished') return toResponse(latest)
    throw tooManyAttempts()
  }
  const checked = check(current.seed, log)

  // The owner only changes when a guest makes an account, so once is enough.
  let owner = userId
  for (let tries = 0; tries < 2; tries++) {
    await save(id, owner, checked)
    const latest = await repository.findById(id)
    if (!latest) throw notFound()
    if (latest.status === 'finished') return toResponse(latest)
    if (latest.status === 'expired') throw expired()
    owner = latest.userId
  }
  throw new Error('The run could not be saved.')
}

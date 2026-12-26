import {
  canBeRanked,
  GameSession,
  type VoyageInfo,
  type VoyageMode,
} from '../session'
import { RequestError, requestRun } from './api'
import { deliver } from './delivery'
import {
  clearUnsent,
  clearVoyage,
  loadVoyage,
  putUnsent,
  saveVoyage,
} from './storage'
import { RUN_LIFETIME_MS } from '@/constants/run'
import {
  abandonRun,
  dailySeed,
  RULES_VERSION,
  type GameState,
  type RunResult,
} from '@/core'
import { utcDate } from '@/utils/utc-date'
import type { UnsentVoyage, Voyage } from './types'
import type { RunMode } from '@/types/api'

const IDLE: Voyage = { status: 'idle' }
const SAVE_EVERY_MS = 400

let voyage: Voyage = IDLE
let boarding = 0
let saveTimer: ReturnType<typeof setTimeout> | undefined
let stopWatching: (() => void) | undefined
const listeners = new Set<() => void>()

const set = (next: Voyage) => {
  voyage = next
  const current = [...listeners]
  for (const listener of current) listener()
}

export const getVoyage = () => voyage
export const getServerVoyage = () => IDLE
export const subscribeVoyage = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(9)), n =>
    n.toString(16).padStart(2, '0'),
  ).join('')

const saveNow = () => {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = undefined
  if (voyage.status === 'playing') saveVoyage(voyage.session.toSaved())
}

function watch(session: GameSession) {
  stopWatching?.()
  const stopState = session.subscribe(() => {
    saveTimer ??= setTimeout(saveNow, SAVE_EVERY_MS)
  })
  const stopEvents = session.onEvent((event, state) => {
    if (event.t === 'ended') end(session, state)
  })
  const onHide = () => {
    if (document.visibilityState === 'hidden') saveNow()
  }
  window.addEventListener('pagehide', saveNow)
  document.addEventListener('visibilitychange', onHide)
  stopWatching = () => {
    stopState()
    stopEvents()
    window.removeEventListener('pagehide', saveNow)
    document.removeEventListener('visibilitychange', onHide)
    stopWatching = undefined
  }
}

const isTestRun = ({ info }: GameSession) => info.mode === 'test'

/** For a voyage that is over: stops saving it and drops the save. */
function forget(session: GameSession) {
  stopWatching?.()
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = undefined
  clearVoyage(isTestRun(session))
}

function play(session: GameSession, notice?: string) {
  watch(session)
  set({ status: 'playing', session, notice })
  saveNow()
}

/** What to say when a voyage has to begin without the server. */
function whyAlone(mode: RunMode, error: unknown) {
  const reason = error instanceof RequestError ? error : undefined
  // From the wrong address, nothing can be sent at the end either.
  if (mode === 'daily' && reason?.code !== 'bad_origin') {
    return 'The shore office is busy or out of reach. Your score is sent at the end.'
  }
  return reason && reason.code !== 'offline'
    ? `Not ranked: ${reason.message}`
    : 'Not ranked: the ship cannot reach the shore office.'
}

/** Starts on the server if it can, and without it if it cannot. */
export async function startVoyage(mode: RunMode) {
  if (voyage.status === 'boarding') return
  const ticket = ++boarding
  stopWatching?.()
  set({ status: 'boarding', mode })

  const date = utcDate()
  let info: VoyageInfo = {
    runId: undefined,
    seed: mode === 'daily' ? dailySeed(date) : newId(),
    mode,
    date,
    startedAt: Date.now(),
  }
  let notice: string | undefined
  try {
    const run = await requestRun(mode)
    if (run.rulesVersion === RULES_VERSION) {
      info = { ...info, runId: run.runId, seed: run.seed }
    } else {
      info = { ...info, outdated: true }
      notice = 'The game was updated. Reload the page to play for a rank.'
    }
  } catch (error) {
    notice = whyAlone(mode, error)
  }
  if (ticket !== boarding) return
  play(new GameSession(info), notice)
}

/** Another ship each time, or a certain one. The server never hears of it. */
export function startTestVoyage(seed = newId().slice(0, 8)) {
  boarding++
  play(
    new GameSession({
      runId: undefined,
      seed,
      mode: 'test',
      date: utcDate(),
      startedAt: Date.now(),
    }),
  )
}

/** What to say when a voyage that is picked up again cannot count. */
function whyUnranked(info: VoyageInfo) {
  if (info.mode === 'test') return
  if (!canBeRanked(info)) {
    return 'Not ranked: the shore office does not know this ship.'
  }
  const { startedAt = Infinity } = info
  if (Date.now() - startedAt > RUN_LIFETIME_MS) {
    return 'Not ranked: this voyage is more than a day old.'
  }
}

/** The voyage under way, if it is of the kind that is asked for. */
const underWay = (isTest: boolean) =>
  voyage.status === 'playing' && isTestRun(voyage.session) === isTest
    ? voyage.session
    : undefined

export function resumeVoyage(isTest = false): boolean {
  if (underWay(isTest)) return true
  const saved = loadVoyage(isTest)
  const session = saved && GameSession.restore(saved)
  if (!session) {
    clearVoyage(isTest)
    return false
  }
  boarding++
  play(session, whyUnranked(session.info))
  return true
}

/** The voyage that can be resumed, if any. Drops one that no longer fits. */
export function savedVoyage(
  isTest = false,
): { mode: VoyageMode; state: GameState } | undefined {
  const saved = loadVoyage(isTest)
  const session =
    underWay(isTest) ?? (saved ? GameSession.restore(saved) : undefined)
  if (!session) {
    clearVoyage(isTest)
    return
  }
  return { mode: session.info.mode, state: session.getState() }
}

export function abandonVoyage() {
  if (voyage.status !== 'playing') return
  const { session } = voyage
  endUnranked(session, abandonRun(session.getState()))
}

/** Back to the menu. A voyage under way stays saved. */
export function leaveVoyage() {
  if (voyage.status === 'playing') saveNow()
  boarding++
  stopWatching?.()
  set(IDLE)
}

/**
 * Drops every voyage in this browser, for an account that is gone. Nothing here
 * says whose they are, so those of others who play on it go too.
 */
export function forgetVoyages() {
  leaveVoyage()
  clearVoyage()
  clearVoyage(true)
  clearUnsent()
}

/** For a voyage that is not sent. */
function endUnranked(session: GameSession, result: RunResult) {
  forget(session)
  const message = isTestRun(session)
    ? `It was a test, on ship ${session.info.seed}.`
    : 'You left early, so this voyage is not ranked.'
  set({
    status: 'ended',
    session,
    result,
    delivery: { kind: 'unsent', retry: false, message },
    unsentId: undefined,
  })
}

function end(session: GameSession, state: GameState) {
  const { result } = state
  if (!result) return
  if (isTestRun(session)) {
    endUnranked(session, result)
    return
  }
  // Write it down before anything else can go wrong.
  const unsent: UnsentVoyage = {
    ...session.toSaved(),
    id: newId(),
    ship: state.ship.name,
    result,
  }
  putUnsent(unsent)
  forget(session)
  set({
    status: 'ended',
    session,
    result,
    delivery: { kind: 'sending' },
    unsentId: unsent.id,
  })
  void retryDelivery()
}

export async function retryDelivery() {
  if (voyage.status !== 'ended' || !voyage.unsentId) return
  const id = voyage.unsentId
  set({ ...voyage, delivery: { kind: 'sending' } })
  const delivery = await deliver(id)
  if (voyage.status !== 'ended' || voyage.unsentId !== id) return
  const waiting = delivery.kind === 'unsent' && delivery.retry
  set({
    ...voyage,
    result: delivery.kind === 'sent' ? delivery.response.result : voyage.result,
    delivery,
    unsentId: waiting ? id : undefined,
  })
}

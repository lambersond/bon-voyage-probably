import { RequestError, requestRun, sendRun } from './api'
import { dropUnsent, loadUnsent, putUnsent } from './storage'
import { RULES_VERSION } from '@/core'
import { utcDate } from '@/utils/utc-date'
import type { Delivery } from './types'

const underWay = new Map<string, Promise<Delivery>>()

/** Sends one finished voyage. Safe to call twice at once. */
export function deliver(id: string): Promise<Delivery> {
  const running = underWay.get(id)
  if (running) return running
  const work = send(id).finally(() => underWay.delete(id))
  underWay.set(id, work)
  return work
}

/** Answers that will not change, however often it is sent. */
const FINAL = new Set<string>([
  'bad_request',
  'bad_log',
  'rules_changed',
  'run_expired',
  'too_large',
  'too_many_attempts',
])

/** The server was offline, or it refused, when the voyage began. */
const UNKNOWN_SHIP =
  'This ship left without telling the shore office, so it cannot be ranked.'

const ADVICE = new Map<string, string>([
  ['not_signed_in', 'You are signed out. Sign in, then send it again.'],
  [
    'not_found',
    'This voyage belongs to another player, or to an account that is gone.',
  ],
])

async function send(id: string): Promise<Delivery> {
  let voyage = loadUnsent().find(v => v.id === id)
  if (!voyage) {
    return { kind: 'unsent', retry: false, message: 'Nothing left to send.' }
  }
  const giveUp = (message: string): Delivery => {
    dropUnsent(id)
    return { kind: 'unsent', retry: false, message }
  }
  if (voyage.rulesVersion !== RULES_VERSION) {
    return giveUp('The game was updated, so this one cannot be ranked.')
  }
  try {
    if (!voyage.runId) {
      // Today's daily ship is the same for everyone, so it can still count.
      if (voyage.mode !== 'daily') return giveUp(UNKNOWN_SHIP)
      const late = 'That daily voyage is over, so it cannot be ranked.'
      if (voyage.date !== utcDate()) return giveUp(late)
      const run = await requestRun('daily')
      if (run.seed !== voyage.seed) return giveUp(late)
      voyage = { ...voyage, runId: run.runId }
      putUnsent(voyage)
    }
    const response = await sendRun(voyage.runId!, {
      log: voyage.log,
      rulesVersion: voyage.rulesVersion,
    })
    dropUnsent(id)
    return { kind: 'sent', response }
  } catch (error) {
    if (!(error instanceof RequestError)) {
      return { kind: 'unsent', retry: true, message: 'Something went wrong.' }
    }
    if (FINAL.has(error.code)) return giveUp(error.message)
    const message = ADVICE.get(error.code) ?? error.message
    return { kind: 'unsent', retry: true, message }
  }
}

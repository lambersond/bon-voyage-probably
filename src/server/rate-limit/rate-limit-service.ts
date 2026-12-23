import { rateLimitsDisabled } from '../env'
import * as repository from './rate-limit-repository'
import type { Limit } from './types'

/** Counts one request. False once there were too many in this window. */
export async function allow(key: string, { max, windowMs }: Limit) {
  if (rateLimitsDisabled()) return true
  const count = await repository.countRequest(key, Date.now(), windowMs)
  return count <= max
}

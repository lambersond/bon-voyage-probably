import { HOUR_MS } from '../constants'
import { ApiError } from '../http'
import { rateLimitService } from '../rate-limit'
import { getClientAddress } from './client-address'

const MAX_GUESTS_PER_HOUR = 30

/**
 * Each guest is a row for good, so one address can only make so many. Better
 * Auth cannot count this: its hour starts again with every guest it lets in.
 */
export async function assertRoomForGuest(request: Request) {
  const address = await getClientAddress(request)
  const hasRoom = await rateLimitService.allow(`${address}|guests`, {
    max: MAX_GUESTS_PER_HOUR,
    windowMs: HOUR_MS,
  })
  if (!hasRoom) {
    throw new ApiError(
      429,
      'too_many_guests',
      'Too many new guests. Try again later.',
    )
  }
}

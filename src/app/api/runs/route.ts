import { z } from 'zod'
import { getClientAddress, getSession } from '@/server/auth'
import { ApiError, assertSameOrigin, readJson, respond } from '@/server/http'
import { runService } from '@/server/run'
import type { StartRunRequest } from '@/types/api'

const bodySchema: z.ZodType<StartRunRequest> = z.object({
  mode: z.enum(['daily', 'free']),
})

export const POST = (request: Request) =>
  respond(async () => {
    assertSameOrigin(request)
    const session = await getSession(request.headers)
    if (!session) {
      throw new ApiError(401, 'not_signed_in', 'Sign in or play as a guest.')
    }
    const { mode } = await readJson(request, bodySchema, 1024)
    const address = await getClientAddress(request)
    return runService.startRun(session.userId, mode, address)
  })

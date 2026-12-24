import { z } from 'zod'
import { getSession } from '@/server/auth'
import { ApiError, assertSameOrigin, readJson, respond } from '@/server/http'
import { MAX_LOG_BYTES } from '@/server/rules'
import { runService } from '@/server/run'
import type { FinishRunRequest } from '@/types/api'

const bodySchema: z.ZodType<FinishRunRequest> = z.object({
  log: z.string().refine(log => Buffer.byteLength(log) <= MAX_LOG_BYTES),
  rulesVersion: z.int(),
})

/** Room for the JSON around the log. */
const MAX_BODY_BYTES = MAX_LOG_BYTES + 256

export const POST = (
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) =>
  respond(async () => {
    assertSameOrigin(request)
    const session = await getSession(request.headers)
    if (!session) {
      throw new ApiError(401, 'not_signed_in', 'Sign in or play as a guest.')
    }
    const { id } = await params
    if (!z.uuid().safeParse(id).success) {
      throw new ApiError(404, 'not_found', 'No such voyage.')
    }
    const body = await readJson(request, bodySchema, MAX_BODY_BYTES)
    return runService.finishRun(session.userId, id, body)
  })

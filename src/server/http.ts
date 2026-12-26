import { getBaseUrl, getTrustedOrigins } from './env'
import type { ApiErrorBody, ApiErrorCode } from '@/types/api'
import type { ZodType } from 'zod'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message)
  }
}

const apiErrorResponse = (error: ApiError) =>
  Response.json(
    {
      error: { code: error.code, message: error.message },
    } satisfies ApiErrorBody,
    {
      status: error.status,
      headers: { 'Cache-Control': 'no-store', ...error.headers },
    },
  )

/** Our own errors as they are. Anything else is logged and kept vague. */
export function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) return apiErrorResponse(error)
  console.error(error)
  return apiErrorResponse(
    new ApiError(500, 'server_error', 'Something broke on our side.'),
  )
}

/** Runs a handler and turns every failure into a JSON error. */
export async function respond(
  handler: () => Promise<unknown>,
): Promise<Response> {
  try {
    return Response.json(await handler(), {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * Blocks requests sent from other websites. Browsers put Origin on every POST
 * and page scripts cannot change it. Our own pages are blocked too when
 * BETTER_AUTH_URL is not where they are, so the answer names that address.
 */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || !getTrustedOrigins().includes(origin)) {
    throw new ApiError(
      403,
      'bad_origin',
      `The shore office only answers at ${getBaseUrl()}.`,
    )
  }
}

const tooLarge = () => new ApiError(413, 'too_large', 'Too much data.')

/** Reads a body and stops as soon as it goes over the limit. */
export async function readLimited(
  request: Request,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(request.headers.get('content-length')) > maxBytes) throw tooLarge()
  if (!request.body) return new Uint8Array()

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel().catch(() => {})
      throw tooLarge()
    }
    chunks.push(value)
  }

  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return body
}

export async function readJson<T>(
  request: Request,
  schema: ZodType<T>,
  maxBytes: number,
): Promise<T> {
  const type = request.headers.get('content-type')?.split(';')[0]?.trim()
  if (type?.toLowerCase() !== 'application/json') {
    throw new ApiError(400, 'bad_request', 'Send JSON.')
  }
  const bytes = await readLimited(request, maxBytes)
  let json: unknown
  try {
    json = JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    throw new ApiError(400, 'bad_request', 'That is not valid JSON.')
  }
  const parsed = schema.safeParse(json)
  if (!parsed.success) {
    throw new ApiError(400, 'bad_request', 'Some fields are missing or wrong.')
  }
  return parsed.data
}

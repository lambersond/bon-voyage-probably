import { assertRoomForGuest, getAuth } from '@/server/auth'
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  readLimited,
} from '@/server/http'

const MAX_BODY_BYTES = 8 * 1024

/**
 * The only Better Auth endpoints the site uses. The rest are closed, such as
 * changing an email address, which is not safe until we can verify one.
 */
const ALLOWED: Record<string, string[]> = {
  GET: ['/get-session'],
  POST: [
    '/sign-in/anonymous',
    '/sign-in/email',
    '/sign-in/username',
    '/sign-out',
    '/sign-up/email',
  ],
}

async function handle(request: Request): Promise<Response> {
  try {
    const path = new URL(request.url).pathname.replace(/^\/api\/auth/, '')
    if (!ALLOWED[request.method]?.includes(path)) {
      throw new ApiError(404, 'not_found', 'Nothing here.')
    }
    const auth = await getAuth()
    if (request.method === 'GET') return await auth.handler(request)

    assertSameOrigin(request)
    if (path === '/sign-in/anonymous') await assertRoomForGuest(request)
    const body = await readLimited(request, MAX_BODY_BYTES)
    return await auth.handler(
      new Request(request.url, {
        method: request.method,
        headers: request.headers,
        body: body.byteLength > 0 ? body : undefined,
      }),
    )
  } catch (error) {
    return errorResponse(error)
  }
}

export { handle as GET, handle as POST }

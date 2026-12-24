import { SOCIAL_PROVIDERS } from '@/constants/account'
import { assertRoomForGuest, getAuth } from '@/server/auth'
import { getBaseUrl } from '@/server/env'
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  readLimited,
} from '@/server/http'

const MAX_BODY_BYTES = 8 * 1024

/** Where Google and Discord send players back. */
const CALLBACKS = SOCIAL_PROVIDERS.map(provider => `/callback/${provider}`)

/**
 * The only Better Auth endpoints the site uses. The rest are closed, such as
 * changing an email address, which is not safe until we can verify one.
 */
const ALLOWED: Record<string, string[]> = {
  GET: ['/get-session', ...CALLBACKS],
  POST: [
    '/delete-user',
    '/sign-in/anonymous',
    '/sign-in/email',
    '/sign-in/social',
    '/sign-in/username',
    '/sign-out',
    '/sign-up/email',
    '/update-user',
  ],
}

const pathOf = (request: Request) =>
  new URL(request.url).pathname.replace(/^\/api\/auth/, '')

async function handle(request: Request): Promise<Response> {
  try {
    const path = pathOf(request)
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

/**
 * A player is looking at the answer to a callback, so it has to lead to a page.
 * Better Auth sees to that after every failure it expects, but not the others.
 */
async function handleGet(request: Request): Promise<Response> {
  const answer = await handle(request)
  return answer.headers.has('location') || !CALLBACKS.includes(pathOf(request))
    ? answer
    : Response.redirect(`${getBaseUrl()}/account?error=server_error`)
}

export { handleGet as GET, handle as POST }

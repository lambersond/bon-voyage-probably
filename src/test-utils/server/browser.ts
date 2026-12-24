import { ORIGIN, PASSWORD } from './constants'
import { fakeLog } from './fake-rules'
import { codeFor } from './providers'
import { ok } from './responses'
import * as authRoute from '@/app/api/auth/[...all]/route'
import * as finishRoute from '@/app/api/runs/[id]/finish/route'
import * as runsRoute from '@/app/api/runs/route'
import { getSession } from '@/server/auth'
import type { SocialProvider } from '@/types/account'
import type { FinishRunResponse, RunMode, StartRunResponse } from '@/types/api'

let nextIp = 1

/** A browser tab: keeps cookies and calls the real route handlers. */
export class Browser {
  cookies = new Map<string, string>()
  ip = `10.0.${nextIp >> 8}.${nextIp++ & 255}`

  async send(
    method: 'GET' | 'POST',
    path: string,
    body?: unknown,
    headers: Record<string, string | undefined> = {},
  ): Promise<Response> {
    const all = new Headers({ 'x-forwarded-for': this.ip })
    if (this.cookies.size > 0) all.set('cookie', this.cookieHeader())
    if (method === 'POST') {
      all.set('origin', ORIGIN)
      all.set('content-type', 'application/json')
    }
    for (const [name, value] of Object.entries(headers)) {
      if (value === undefined) all.delete(name)
      else all.set(name, value)
    }
    const request = new Request(`${ORIGIN}${path}`, {
      method,
      headers: all,
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
    const response = await this.route(request)
    for (const cookie of response.headers.getSetCookie()) {
      const [pair = '', ...attributes] = cookie.split(';')
      const at = pair.indexOf('=')
      const name = pair.slice(0, at)
      if (attributes.some(text => /^\s*max-age=0$/i.test(text))) {
        this.cookies.delete(name)
      } else this.cookies.set(name, pair.slice(at + 1))
    }
    return response
  }

  private cookieHeader() {
    return [...this.cookies].map(pair => pair.join('=')).join('; ')
  }

  private route(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/auth/')) {
      return request.method === 'GET'
        ? authRoute.GET(request)
        : authRoute.POST(request)
    }
    if (pathname === '/api/runs') return runsRoute.POST(request)
    const id = /^\/api\/runs\/([^/]+)\/finish$/.exec(pathname)?.[1]
    if (id === undefined) throw new Error(`No route for ${pathname}`)
    return finishRoute.POST(request, { params: Promise.resolve({ id }) })
  }

  post(
    path: string,
    body?: unknown,
    headers?: Record<string, string | undefined>,
  ) {
    return this.send('POST', path, body, headers)
  }

  async guest() {
    await ok(this.post('/api/auth/sign-in/anonymous', {}))
    return this
  }

  signUp(username: string, extra: Record<string, unknown> = {}) {
    return this.post('/api/auth/sign-up/email', {
      email: `${username.toLowerCase()}@example.com`,
      password: PASSWORD,
      name: username,
      username,
      ...extra,
    })
  }

  signIn(username: string, password = PASSWORD) {
    return this.post('/api/auth/sign-in/username', { username, password })
  }

  /** Presses a button such as "Continue with Google". Where does it lead? */
  async leaveFor(provider: SocialProvider): Promise<URL> {
    const { url } = await ok<{ url: string }>(
      this.post('/api/auth/sign-in/social', { provider }),
    )
    return new URL(url)
  }

  /** Comes back from there with this answer. Where does that lead? */
  async comeBack(provider: SocialProvider, answer: Record<string, string>) {
    const query = new URLSearchParams(answer).toString()
    const response = await this.send(
      'GET',
      `/api/auth/callback/${provider}?${query}`,
    )
    const next = new URL(response.headers.get('location')!, ORIGIN)
    return next.href.replace(ORIGIN, '')
  }

  /** The whole way there and back, for the person with this address. */
  async continueWith(
    provider: SocialProvider,
    email: string,
    changes?: Record<string, unknown>,
  ) {
    const away = await this.leaveFor(provider)
    return this.comeBack(provider, {
      code: codeFor(provider, email, changes),
      state: away.searchParams.get('state')!,
    })
  }

  /** What server components see. */
  session() {
    return getSession(new Headers({ cookie: this.cookieHeader() }))
  }

  async userId(): Promise<string> {
    const { user } = await ok<{ user: { id: string } }>(
      this.send('GET', '/api/auth/get-session'),
    )
    return user.id
  }

  start(mode: RunMode = 'free') {
    return ok<StartRunResponse>(this.post('/api/runs', { mode }))
  }

  finish(id: string, log: string, rulesVersion = 7) {
    return this.post(`/api/runs/${id}/finish`, { log, rulesVersion })
  }

  async play(
    score: number,
    achievements: string[] = [],
    mode: RunMode = 'free',
    outcome?: string,
  ) {
    const { runId } = await this.start(mode)
    const log = fakeLog(score, achievements, outcome)
    return ok<FinishRunResponse>(this.finish(runId, log))
  }
}

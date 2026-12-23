import { BASE_URL } from './constants'
import type { Context } from './types'

/** Sends JSON with the visitor's cookies, but not from the page itself. */
export async function post(
  context: Context,
  url: string,
  data: unknown,
  headers?: Record<string, string>,
): Promise<{ status: number; body: any }> {
  const response = await context.request.post(url, {
    data,
    headers: headers ?? { Origin: BASE_URL },
  })
  return { status: response.status(), body: await response.json() }
}

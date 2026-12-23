import { ensurePlayer } from '@/lib/auth-client'
import type {
  ApiErrorBody,
  ApiErrorCode,
  FinishRunRequest,
  FinishRunResponse,
  RunMode,
  StartRunRequest,
  StartRunResponse,
} from '@/types/api'

const TIMEOUT_MS = 10_000

/** `code` is 'offline' when no usable answer came back at all. */
export class RequestError extends Error {
  constructor(
    readonly code: ApiErrorCode | 'offline',
    message: string,
  ) {
    super(message)
  }
}

const offline = () =>
  new RequestError('offline', 'The ship cannot reach the shore office.')

const within = <T>(work: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>
  return Promise.race([
    work,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(offline()), TIMEOUT_MS)
    }),
  ]).finally(() => clearTimeout(timer))
}

const post = async <T>(url: string, body: unknown): Promise<T> => {
  let response: Response
  let json: unknown
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    json = await response.json()
  } catch {
    throw offline()
  }
  if (response.ok) return json as T
  const error = (json as Partial<ApiErrorBody> | null)?.error
  throw error?.code
    ? new RequestError(error.code, error.message)
    : new RequestError('server_error', 'Something broke on our side.')
}

/** Signs in as a guest first if nobody is signed in. */
export const requestRun = async (mode: RunMode): Promise<StartRunResponse> => {
  try {
    await within(ensurePlayer())
  } catch (error) {
    const isTooMany = error instanceof Error && error.cause === 429
    throw isTooMany
      ? new RequestError('too_many_guests', 'Too many new guests. Try later.')
      : offline()
  }
  const body: StartRunRequest = { mode }
  return post('/api/runs', body)
}

export const sendRun = (runId: string, body: FinishRunRequest) =>
  post<FinishRunResponse>(`/api/runs/${encodeURIComponent(runId)}/finish`, body)

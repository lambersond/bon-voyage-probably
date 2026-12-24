import type { ApiErrorBody } from '@/types/api'

/** The body of a response that must have worked. */
export async function ok<T = unknown>(
  answer: Response | Promise<Response>,
): Promise<T> {
  const response = await answer
  const text = await response.text()
  if (response.status !== 200) {
    throw new Error(`Expected 200, got ${response.status}: ${text}`)
  }
  return JSON.parse(text) as T
}

export async function statusOf(answer: Promise<Response>): Promise<number> {
  const response = await answer
  return response.status
}

export async function errorCode(response: Response): Promise<string> {
  const { error } = (await response.json()) as ApiErrorBody
  return error.code
}

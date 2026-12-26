/** @jest-environment node */
import { assertSameOrigin, errorResponse } from './http'
import { setEnv } from '@/test-utils/server/env'

afterEach(() => jest.restoreAllMocks())

it('logs an unexpected error and tells the browser nothing about it', async () => {
  const error = new Error('password authentication failed for db.internal')
  const log = jest.spyOn(console, 'error').mockImplementationOnce(() => {})
  const response = errorResponse(error)
  expect(response.status).toBe(500)
  expect(await response.json()).toEqual({
    error: { code: 'server_error', message: 'Something broke on our side.' },
  })
  expect(log).toHaveBeenCalledWith(error)
})

it('names the right address to whoever comes from another one', () => {
  setEnv({ BETTER_AUTH_URL: 'https://cruise.example' })
  const request = new Request('https://www.cruise.example', {
    headers: { origin: 'https://www.cruise.example' },
  })
  expect(() => assertSameOrigin(request)).toThrow(
    'The shore office only answers at https://cruise.example.',
  )
})

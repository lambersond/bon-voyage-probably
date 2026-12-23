/** @jest-environment node */
import { errorResponse } from './http'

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

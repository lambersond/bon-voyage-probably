import { authClient, ensurePlayer } from './auth-client'

jest.mock('better-auth/react', () => ({
  createAuthClient: () => ({
    getSession: jest.fn(),
    signIn: { anonymous: jest.fn() },
  }),
}))

const getSession = jest.mocked(authClient.getSession)
const anonymous = jest.mocked(authClient.signIn.anonymous)

const nobody = { data: undefined, error: undefined }
const somebody = { data: { user: { id: 'someone' } }, error: undefined }
const reason = { code: 'server_error', message: 'No.' }
const failure = { data: undefined, error: { status: 500, error: reason } }

describe('ensurePlayer', () => {
  beforeEach(() => {
    getSession.mockResolvedValue(nobody)
    anonymous.mockResolvedValue(somebody as never)
  })

  it('makes one guest, however often it is called at once', async () => {
    await Promise.all([ensurePlayer(), ensurePlayer(), ensurePlayer()])
    expect(anonymous).toHaveBeenCalledTimes(1)
  })

  it('keeps whoever is signed in', async () => {
    getSession.mockResolvedValue(somebody)
    await ensurePlayer()
    expect(anonymous).not.toHaveBeenCalled()
  })

  it('makes no guest when it cannot tell who is playing', async () => {
    getSession.mockResolvedValue(failure)
    await expect(ensurePlayer()).rejects.toMatchObject({
      message: 'Could not check who is playing.',
      cause: failure.error,
    })
    expect(anonymous).not.toHaveBeenCalled()
  })

  it('can be tried again after a failure', async () => {
    anonymous.mockResolvedValueOnce(failure as never)
    await expect(ensurePlayer()).rejects.toMatchObject({
      message: 'Could not start a guest session.',
      cause: failure.error,
    })
    await ensurePlayer()
    expect(anonymous).toHaveBeenCalledTimes(2)
  })
})

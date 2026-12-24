import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChooseName } from './choose-name'
import '@/test-utils/client/browser-apis'
import { authClient } from '@/lib/auth-client'
import { USERNAME_MAX } from '@/utils/username'

const mockRefresh = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))
jest.mock('@/lib/auth-client', () => ({
  authClient: { updateUser: jest.fn() },
}))

const mockUpdate = jest.mocked(authClient.updateUser) as jest.Mock

const choose = async (name: string) => {
  const user = userEvent.setup()
  render(<ChooseName />)
  const box = screen.getByLabelText('Public name')
  await user.type(box, name)
  await user.click(screen.getByRole('button', { name: 'Use this name' }))
  return box
}

describe('components/auth-forms/choose-name', () => {
  beforeEach(() => {
    mockUpdate.mockReset().mockResolvedValue({ error: undefined })
  })

  it('should send a tidy name and refresh the page', async () => {
    await choose(' deckhand ')
    expect(mockUpdate).toHaveBeenCalledWith({ username: 'deckhand' })
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it.each(['a b', 'x'.repeat(USERNAME_MAX + 1)])(
    'should explain why "%s" will not do, and send nothing',
    async name => {
      const box = await choose(name)
      expect(box).toBeInvalid()
      expect(box).toHaveFocus()
      expect(mockUpdate).not.toHaveBeenCalled()
    },
  )

  it('should stay busy until the page shows the name', async () => {
    const { promise, resolve } = Promise.withResolvers<void>()
    mockRefresh.mockReturnValueOnce(promise)
    await choose('deckhand')
    const button = screen.getByRole('button', { name: 'One moment...' })
    expect(button).toBeDisabled()
    await act(async () => resolve())
    expect(button).toBeEnabled()
  })

  it('should show what the server says', async () => {
    mockUpdate.mockResolvedValue({ error: { message: 'That name is taken.' } })
    await choose('deckhand')
    expect(screen.getByRole('alert')).toHaveTextContent('That name is taken.')
    expect(mockRefresh).not.toHaveBeenCalled()
  })

  it('should say what to do when the player was signed out elsewhere', async () => {
    mockUpdate.mockResolvedValue({
      error: { code: 'UNAUTHORIZED', message: 'Unauthorized' },
    })
    await choose('deckhand')
    expect(screen.getByRole('alert')).toHaveTextContent('Reload the page.')
  })
})

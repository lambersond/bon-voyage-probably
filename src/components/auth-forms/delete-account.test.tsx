import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DeleteAccount } from './delete-account'
import '@/test-utils/client/browser-apis'
import { forgetVoyages } from '@/game/voyage'
import { authClient } from '@/lib/auth-client'

const mockRefresh = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))
jest.mock('@/game/voyage', () => ({ forgetVoyages: jest.fn() }))
jest.mock('@/lib/auth-client', () => ({
  authClient: { deleteUser: jest.fn(), getSession: jest.fn() },
}))

const mockDelete = jest.mocked(authClient.deleteUser) as jest.Mock
const mockSession = jest.mocked(authClient.getSession) as jest.Mock

const button = (name: string) => screen.getByRole('button', { name })
const press = (name: string) => userEvent.click(button(name))

const open = async () => {
  const page = render(<DeleteAccount userId='ann' />)
  await press('Delete my account')
  return page
}

describe('components/auth-forms/delete-account', () => {
  beforeEach(() => {
    mockDelete.mockReset().mockResolvedValue({ error: undefined })
    mockSession.mockReset().mockResolvedValue({ data: { user: { id: 'ann' } } })
  })

  it('should ask first, and take no for an answer', async () => {
    await open()
    expect(screen.getByRole('dialog')).toHaveTextContent('gone for good')
    const names = screen.getAllByRole('button').map(b => b.textContent)
    expect(names.slice(-2)).toEqual(['Keep it', 'Delete it all'])
    await press('Keep it')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button('Delete my account')).toHaveFocus()
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('should say when the account is gone, then show the page anew', async () => {
    await open()
    await press('Delete it all')
    expect(screen.getByRole('status')).toHaveTextContent('account is gone')
    expect(screen.getByRole('status')).toHaveFocus()
    expect(forgetVoyages).toHaveBeenCalledTimes(1)
    expect(mockRefresh).not.toHaveBeenCalled()
    await press('Close')
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should come back with the answer when closed before it', async () => {
    const { promise, resolve } = Promise.withResolvers<{ error: undefined }>()
    mockDelete.mockReturnValue(promise)
    await open()
    await press('Delete it all')
    expect(button('Delete it all')).toBeDisabled()
    expect(button('Keep it')).toBeDisabled()
    await press('Close')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await act(async () => resolve({ error: undefined }))
    expect(screen.getByRole('status')).toHaveTextContent('account is gone')
  })

  it('should show the truth to whoever left before the answer', async () => {
    const { promise, resolve } = Promise.withResolvers<{ error: undefined }>()
    mockDelete.mockReturnValue(promise)
    const { unmount } = await open()
    await press('Delete it all')
    unmount()
    await act(async () => resolve({ error: undefined }))
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should not delete someone else who has signed in meanwhile', async () => {
    mockSession.mockResolvedValue({ data: { user: { id: 'bob' } } })
    await open()
    await press('Delete it all')
    expect(screen.getByRole('alert')).toHaveTextContent('Reload the page.')
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('should say how, when signing in was long ago', async () => {
    mockDelete.mockResolvedValue({ error: { code: 'SESSION_EXPIRED' } })
    await open()
    await press('Delete it all')
    expect(screen.getByRole('alert')).toHaveTextContent('sign in again')
    expect(button('Delete it all')).toBeEnabled()
    expect(forgetVoyages).not.toHaveBeenCalled()
    await press('Close')
    await press('Delete my account')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

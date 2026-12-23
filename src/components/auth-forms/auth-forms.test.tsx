import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForms } from './auth-forms'
import { authClient } from '@/lib/auth-client'

const mockRefresh = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))
jest.mock('@/lib/auth-client', () => ({
  authClient: {
    signUp: { email: jest.fn() },
    signIn: { email: jest.fn(), username: jest.fn() },
  },
}))

const mockSignUp = jest.mocked(authClient.signUp.email) as jest.Mock
const mockByEmail = jest.mocked(authClient.signIn.email) as jest.Mock
const mockByName = jest.mocked(authClient.signIn.username) as jest.Mock
const PASSWORD = 'a long password'

const setUp = () => {
  const user = userEvent.setup()
  render(<AuthForms />)
  const click = (name: string) =>
    user.click(screen.getByRole('button', { name }))
  const fill = async (label: string, text: string) => {
    await user.type(screen.getByLabelText(label), text)
  }
  return { click, fill }
}

const openSignIn = async () => {
  const page = setUp()
  await page.click('Sign in')
  return page
}

/** Not the button of the same name that opens the form. */
const submitSignIn = async () => {
  const [, button] = screen.getAllByRole('button', { name: 'Sign in' })
  await userEvent.click(button!)
}

describe('components/auth-forms', () => {
  beforeEach(() => {
    for (const mock of [mockSignUp, mockByEmail, mockByName]) {
      mock.mockReset().mockResolvedValue({ error: undefined })
    }
  })

  it('should explain every box that is wrong and send nothing', async () => {
    const { click } = setUp()
    await click('Make my account')

    for (const label of ['Public name', 'Email', 'Password']) {
      expect(screen.getByLabelText(label)).toBeInvalid()
    }
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
      'Never shown to anyone. Check the address.',
    )
    expect(screen.getByLabelText('Public name')).toHaveFocus()
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('should move to the first box that is wrong', async () => {
    const { click, fill } = setUp()
    await fill('Public name', 'deckhand')
    await click('Make my account')
    expect(screen.getByLabelText('Email')).toHaveFocus()
  })

  it('should make an account with tidy values and refresh the page', async () => {
    const { click, fill } = setUp()
    await fill('Public name', ' deckhand ')
    await fill('Email', 'deckhand@example.com')
    await fill('Password', PASSWORD)
    await click('Make my account')

    expect(mockSignUp).toHaveBeenCalledWith({
      email: 'deckhand@example.com',
      password: PASSWORD,
      name: 'deckhand',
      username: 'deckhand',
    })
    expect(mockRefresh).toHaveBeenCalledTimes(1)
  })

  it('should sign in by email or by name', async () => {
    const { fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(mockByName).toHaveBeenCalledWith({
      username: 'deckhand',
      password: PASSWORD,
    })

    await fill('Public name or email', '@example.com')
    await submitSignIn()
    expect(mockByEmail).toHaveBeenCalledWith({
      email: 'deckhand@example.com',
      password: PASSWORD,
    })
  })

  it('should ask for both boxes when signing in', async () => {
    await openSignIn()
    await submitSignIn()
    expect(screen.getByRole('alert')).toHaveTextContent('Fill in both boxes.')
    expect(screen.getByLabelText('Public name or email')).toHaveFocus()
    expect(mockByName).not.toHaveBeenCalled()
  })

  it('should show what the server says, until the other form opens', async () => {
    mockByName.mockResolvedValue({ error: { message: 'Wrong password.' } })
    const { click, fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong password.')
    expect(mockRefresh).not.toHaveBeenCalled()

    await click('New account')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should allow another try when the server does not answer', async () => {
    mockByName.mockRejectedValue(new TypeError('network'))
    const { fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(screen.getByRole('alert')).toHaveTextContent(/not answering/)
    expect(screen.getAllByRole('button', { name: 'Sign in' })[1]).toBeEnabled()
  })
})

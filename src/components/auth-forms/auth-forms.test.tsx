import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForms } from './auth-forms'
import '@/test-utils/client/browser-apis'
import { authClient } from '@/lib/auth-client'
import type { AuthFormsProps } from './types'

const mockRefresh = jest.fn()
const mockReplace = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh, replace: mockReplace }),
}))
jest.mock('@/lib/auth-client', () => ({
  authClient: {
    signUp: { email: jest.fn() },
    signIn: { email: jest.fn(), social: jest.fn(), username: jest.fn() },
  },
}))

const mockSignUp = jest.mocked(authClient.signUp.email) as jest.Mock
const mockByEmail = jest.mocked(authClient.signIn.email) as jest.Mock
const mockByName = jest.mocked(authClient.signIn.username) as jest.Mock
const mockSocial = jest.mocked(authClient.signIn.social) as jest.Mock
const PASSWORD = 'a long password'

const setUp = (props: Partial<AuthFormsProps> = {}) => {
  const user = userEvent.setup()
  render(<AuthForms providers={[]} {...props} />)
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

const passwordForm = () =>
  screen.getByLabelText<HTMLInputElement>('Password').form

describe('components/auth-forms', () => {
  beforeEach(() => {
    for (const mock of [mockSignUp, mockByEmail, mockByName, mockSocial]) {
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

  it('should keep a password out of the address, even before scripts run', async () => {
    const { click } = setUp()
    expect(passwordForm()).toHaveAttribute('method', 'post')
    await click('Sign in')
    expect(passwordForm()).toHaveAttribute('method', 'post')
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
    const scroll = jest.spyOn(Element.prototype, 'scrollIntoView')
    mockByName.mockResolvedValue({ error: { message: 'Wrong password.' } })
    const { click, fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(screen.getByRole('alert')).toHaveTextContent('Wrong password.')
    expect(scroll.mock.contexts).toEqual([screen.getByRole('alert')])
    expect(mockRefresh).not.toHaveBeenCalled()

    await click('New account')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('should not ask for another address when there is an account', async () => {
    mockSignUp.mockResolvedValue({
      error: { code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' },
    })
    const { click, fill } = setUp()
    await fill('Public name', 'deckhand')
    await fill('Email', 'deckhand@example.com')
    await fill('Password', PASSWORD)
    await click('Make my account')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'the same way as before',
    )
  })

  it('should pass on the reason of our own server', async () => {
    const { click } = setUp({ providers: ['discord'] })
    const reason = { code: 'bad_origin', message: 'Only at that address.' }
    mockSocial.mockResolvedValue({ error: { status: 403, error: reason } })
    await click('Continue with Discord')
    expect(screen.getByRole('alert')).toHaveTextContent('Only at that address.')
  })

  it.each([
    ['does not answer', () => Promise.reject(new TypeError('network'))],
    ['gives no reason', () => Promise.resolve({ error: { status: 502 } })],
  ])('should allow another try when the server %s', async (_, answer) => {
    mockByName.mockImplementation(answer)
    const { fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(screen.getByRole('alert')).toHaveTextContent(/isn't answering/)
    expect(screen.getAllByRole('button', { name: 'Sign in' })[1]).toBeEnabled()
  })

  it('should offer only the companies that are set up', () => {
    setUp({ providers: ['discord'] })
    const buttons = screen.getAllByRole('button', { name: /^Continue with/ })
    expect(buttons).toHaveLength(1)
    expect(buttons[0]).toHaveAccessibleName('Continue with Discord')
  })

  it('should leave for the company', async () => {
    const { click } = setUp({ providers: ['google', 'discord'] })
    await click('Continue with Google')
    expect(mockSocial).toHaveBeenCalledWith({ provider: 'google' })
  })

  it.each([
    ['tidy up the address', '/account?error=access_denied', [['/account']]],
    ['leave alone who is about to go elsewhere', '/account', []],
    ['leave alone who has gone elsewhere', '/play?seed=1', []],
  ])('should %s once a password works', async (_, address, moves) => {
    history.replaceState(undefined, '', address)
    const { fill } = await openSignIn()
    await fill('Public name or email', 'deckhand')
    await fill('Password', PASSWORD)
    await submitSignIn()
    expect(mockRefresh).toHaveBeenCalledTimes(1)
    expect(mockReplace.mock.calls).toEqual(moves)
  })

  it('should say why signing in there did not work', async () => {
    mockSocial.mockResolvedValue({ error: { message: 'Too many tries.' } })
    const { click } = setUp({ providers: ['google'], problem: 'Turned back.' })
    expect(screen.getByRole('alert')).toHaveTextContent('Turned back.')
    await click('Continue with Google')
    expect(screen.getByText('Too many tries.')).toBeVisible()
  })

  it('should not pull back up who has scrolled past the reason', () => {
    const scroll = jest.spyOn(Element.prototype, 'scrollIntoView')
    jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValueOnce({ top: -200 } as DOMRect)
    setUp({ problem: 'Turned back.' })
    expect(scroll).not.toHaveBeenCalled()
  })
})

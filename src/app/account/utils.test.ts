import { signInProblem } from './utils'

describe('app/account/signInProblem', () => {
  it('should say nothing when all is well', () => {
    expect(signInProblem()).toBeUndefined()
  })

  it.each([
    ['access_denied', /turned back/],
    ['account_not_linked', /has an account already/],
    ['email_not_found', /needs one/],
    ['state_mismatch', /lost track/],
  ])('should explain %s', (code, words) => {
    expect(signInProblem(code)).toMatch(words)
  })

  // Anyone can send a player a link with any text in it.
  it.each(['Your account is lost', 'constructor', '', ['access_denied', 'x']])(
    'should never repeat what the address says, as in %j',
    code => {
      expect(signInProblem(code)).toBe(
        'Signing in did not work. Try again in a moment.',
      )
    },
  )
})

import { AuthField } from './auth-field'

/** The box for a new public name. */
export function UsernameField({ problem }: Readonly<{ problem?: string }>) {
  return (
    <AuthField
      id='username'
      label='Public name'
      hint="Shown on the leaderboard. You can't change it later."
      problem={problem}
      autoComplete='username'
      autoCapitalize='none'
      spellCheck={false}
    />
  )
}

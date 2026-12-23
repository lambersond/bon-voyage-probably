'use client'

import { AuthField } from './auth-field'
import { useAuthForms } from './use-auth-forms'
import { PASSWORD_MIN } from '@/constants/account'
import { USERNAME_MAX } from '@/utils/username'

export function AuthForms() {
  const { joining, busy, error, problems, show, signUp, signIn } =
    useAuthForms()

  return (
    <div className='max-w-md'>
      <div className='mb-6 flex flex-wrap gap-2'>
        <button
          type='button'
          aria-pressed={joining}
          onClick={() => show(true)}
          className={`btn btn-small ${joining ? '' : 'btn-paper'}`}
        >
          New account
        </button>
        <button
          type='button'
          aria-pressed={!joining}
          onClick={() => show(false)}
          className={`btn btn-small ${joining ? 'btn-paper' : ''}`}
        >
          Sign in
        </button>
      </div>

      {joining ? (
        <form key='up' noValidate onSubmit={signUp} className='space-y-4'>
          <AuthField
            id='username'
            label='Public name'
            hint='Shown on the leaderboard. It cannot be changed later.'
            problem={problems.username}
            autoComplete='username'
            autoCapitalize='none'
            spellCheck={false}
            maxLength={USERNAME_MAX}
          />
          <AuthField
            id='email'
            type='email'
            label='Email'
            hint='Never shown to anyone.'
            problem={problems.email}
            autoComplete='email'
          />
          <AuthField
            id='password'
            type='password'
            label='Password'
            hint={`At least ${PASSWORD_MIN} characters. There is no reset yet, so write it down.`}
            problem={problems.password}
            autoComplete='new-password'
          />
          <button type='submit' disabled={busy} className='btn btn-coral'>
            {busy ? 'One moment...' : 'Make my account'}
          </button>
        </form>
      ) : (
        <form key='in' noValidate onSubmit={signIn} className='space-y-4'>
          <AuthField
            id='who'
            label='Public name or email'
            autoComplete='username'
            autoCapitalize='none'
            spellCheck={false}
          />
          <AuthField
            id='password'
            type='password'
            label='Password'
            autoComplete='current-password'
          />
          <button type='submit' disabled={busy} className='btn btn-coral'>
            {busy ? 'One moment...' : 'Sign in'}
          </button>
        </form>
      )}
      {error && (
        <p
          role='alert'
          className='mt-4 border-4 border-coral p-3 font-bold text-maroon'
        >
          {error}
        </p>
      )}
    </div>
  )
}

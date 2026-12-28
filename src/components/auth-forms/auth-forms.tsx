'use client'

import { AuthField } from './auth-field'
import { ProblemNote } from './problem-note'
import { SocialButtons } from './social-buttons'
import { useAuthForms } from './use-auth-forms'
import { UsernameField } from './username-field'
import { PASSWORD_MIN } from '@/constants/account'
import type { AuthFormsProps } from './types'

export function AuthForms({ providers, problem }: Readonly<AuthFormsProps>) {
  const { joining, busy, error, problems, show, signUp, signIn } =
    useAuthForms()

  return (
    <div className='max-w-md'>
      {problem && (
        <div className='mb-6'>
          <ProblemNote text={problem} />
        </div>
      )}
      {providers.length > 0 && (
        <>
          <SocialButtons providers={providers} />
          <p className='tear-x my-6 pt-6'>Or with a password:</p>
        </>
      )}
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
        <form
          key='up'
          method='post'
          noValidate
          onSubmit={signUp}
          className='space-y-4'
        >
          <UsernameField problem={problems.username} />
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
            hint={`At least ${PASSWORD_MIN} characters. There's no way to reset it yet, so write it down.`}
            problem={problems.password}
            autoComplete='new-password'
          />
          <button type='submit' disabled={busy} className='btn btn-coral'>
            {busy ? 'One moment...' : 'Make my account'}
          </button>
        </form>
      ) : (
        <form
          key='in'
          method='post'
          noValidate
          onSubmit={signIn}
          className='space-y-4'
        >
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
      {error && <ProblemNote text={error} />}
    </div>
  )
}

'use client'

import { ProblemNote } from './problem-note'
import { useChooseName } from './use-choose-name'
import { UsernameField } from './username-field'

/** For an account from Google or Discord, which begins without a name. */
export function ChooseName() {
  const { busy, error, problem, choose } = useChooseName()
  return (
    <form
      method='post'
      noValidate
      onSubmit={event => void choose(event)}
      className='max-w-md space-y-4'
    >
      <UsernameField problem={problem} />
      <button type='submit' disabled={busy} className='btn btn-coral'>
        {busy ? 'One moment...' : 'Use this name'}
      </button>
      {error && <ProblemNote text={error} />}
    </form>
  )
}

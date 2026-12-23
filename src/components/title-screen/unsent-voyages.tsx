'use client'

import { useUnsentVoyages } from './use-unsent-voyages'

/** Offers to send finished voyages again. Nothing to see if there are none. */
export function UnsentVoyages() {
  const { count, busy, message, sendAll, forgetAll } = useUnsentVoyages()
  if (count === 0 && !message) return
  return (
    <section className='sheet mt-2 p-3 text-sm' aria-live='polite'>
      {count > 0 && (
        <>
          <p className='font-bold'>
            {count === 1
              ? 'One finished voyage was never sent'
              : `${count} finished voyages were never sent`}
            .
          </p>
          <button
            type='button'
            disabled={busy}
            onClick={() => void sendAll()}
            className='btn btn-lagoon btn-small mt-1'
          >
            Send
          </button>
          <button
            type='button'
            disabled={busy}
            onClick={forgetAll}
            className='btn btn-paper btn-small mt-1 ml-2'
          >
            Forget
          </button>
        </>
      )}
      {message && <p className='mt-1'>{message}</p>}
    </section>
  )
}

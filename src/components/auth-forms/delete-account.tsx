'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { flushSync } from 'react-dom'
import { Modal } from '../common/modal'
import { ProblemNote } from './problem-note'
import { useAuthRequest } from './use-auth-request'
import { forgetVoyages } from '@/game/voyage'
import { authClient } from '@/lib/auth-client'
import type { AuthAnswer } from './types'

/** Since the page came, someone else can have signed in from another tab. */
const deleteOnly = async (userId: string): Promise<AuthAnswer> => {
  const { data, error } = await authClient.getSession()
  if (error) return { error }
  return data?.user.id === userId
    ? authClient.deleteUser()
    : { error: { code: 'UNAUTHORIZED' } }
}

const takeFocus = (message: HTMLElement | null) => message?.focus()

/** Deletes everything we have about the player, after asking once. */
export function DeleteAccount({ userId }: Readonly<{ userId: string }>) {
  const router = useRouter()
  const opener = useRef<HTMLButtonElement>(null)
  const { busy, error, setError, send } = useAuthRequest()
  const [open, setOpen] = useState(false)
  const [gone, setGone] = useState(false)

  const deleteAccount = async () => {
    const isGone = await send(deleteOnly(userId))
    if (isGone) forgetVoyages()
    // Whoever has left the page would find it as it was on the way back.
    if (!opener.current) return router.refresh()
    setGone(isGone)
    // Whoever closed the dialog too early still has to see how it ended.
    setOpen(true)
  }

  const close = () => {
    // At once, because nothing behind an open dialog can have the focus.
    flushSync(() => setOpen(false))
    opener.current?.focus()
    setError('')
    // Not earlier, because the page then drops the dialog.
    if (gone) router.refresh()
  }

  return (
    <>
      <button
        ref={opener}
        type='button'
        onClick={() => setOpen(true)}
        className='btn btn-paper btn-small'
      >
        Delete my account
      </button>
      {open && (
        <Modal title='Delete my account' onClose={close}>
          {gone ? (
            <p role='status' tabIndex={-1} ref={takeFocus}>
              Your account is gone, with everything in it.
            </p>
          ) : (
            <>
              <p>
                Your email address, your name, your voyages and your badges will
                be gone for good. Nobody can bring them back.
              </p>
              <div className='mt-4 flex flex-wrap gap-3'>
                {/* First, because the second tap of two can land here. */}
                <button
                  type='button'
                  disabled={busy}
                  onClick={close}
                  className='btn btn-paper'
                >
                  Keep it
                </button>
                <button
                  type='button'
                  disabled={busy}
                  onClick={() => void deleteAccount()}
                  className='btn btn-coral'
                >
                  Delete it all
                </button>
              </div>
              {error && <ProblemNote text={error} />}
            </>
          )}
        </Modal>
      )}
    </>
  )
}

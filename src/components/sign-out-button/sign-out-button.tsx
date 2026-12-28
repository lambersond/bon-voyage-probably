'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const signOut = async () => {
    setBusy(true)
    const { error } = await authClient
      .signOut()
      .catch(() => ({ error: true as const }))
    setBusy(false)
    setFailed(Boolean(error))
    if (!error) router.refresh()
  }

  return (
    <div>
      <button
        type='button'
        disabled={busy}
        onClick={() => void signOut()}
        className='btn btn-paper btn-small'
      >
        Sign out
      </button>
      {failed && (
        <p role='alert' className='text-sm text-maroon'>
          That didn&apos;t work. Try again.
        </p>
      )}
    </div>
  )
}

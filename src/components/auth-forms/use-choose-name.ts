import { useState, type SubmitEvent } from 'react'
import { useRouter } from 'next/navigation'
import { flushSync } from 'react-dom'
import { useAuthRequest } from './use-auth-request'
import { focusBox, text } from './utils'
import { authClient } from '@/lib/auth-client'
import { usernameProblem } from '@/utils/username'

/** Gives an account from Google or Discord its public name. */
export const useChooseName = () => {
  const router = useRouter()
  const { busy, error, setError, send, startLeaving } = useAuthRequest()
  const [problem, setProblem] = useState<string>()

  const choose = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const username = text(new FormData(form), 'username').trim()
    const found = usernameProblem(username)
    // At once, so a screen reader finds the reason next to the box.
    flushSync(() => setProblem(found))
    if (found) {
      setError('')
      return focusBox(form, 'username')
    }
    const hasName = await send(authClient.updateUser({ username }))
    if (hasName) startLeaving(() => router.refresh())
  }

  return { busy, error, problem, choose }
}

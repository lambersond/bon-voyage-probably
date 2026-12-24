import { useState, type SubmitEvent } from 'react'
import { useRouter } from 'next/navigation'
import { flushSync } from 'react-dom'
import { useAuthRequest } from './use-auth-request'
import { focusBox, signUpProblems, text } from './utils'
import { authClient } from '@/lib/auth-client'
import type { AuthAnswer, SignUpProblems } from './types'

/** Which form is open, and what happens when it is sent. */
export const useAuthForms = () => {
  const router = useRouter()
  const { busy, error, setError, send, startLeaving } = useAuthRequest()
  const [joining, setJoining] = useState(true)
  const [problems, setProblems] = useState<SignUpProblems>({})

  const finish = async (work: Promise<AuthAnswer>) => {
    if (!(await send(work))) return
    startLeaving(() => {
      // The address can still say why Google or Discord did not work. Only
      // then, because this would stop a player on the way to another page.
      if (location.href.includes('/account?')) router.replace('/account')
      router.refresh()
    })
  }

  const signUp = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const target = event.currentTarget
    const form = new FormData(target)
    const username = text(form, 'username').trim()
    const email = text(form, 'email').trim()
    const password = text(form, 'password')
    const found = signUpProblems({ username, email, password })
    // At once, so a screen reader finds the reason next to the box.
    flushSync(() => setProblems(found))
    const [wrong] = Object.keys(found)
    if (wrong) {
      setError('')
      return focusBox(target, wrong)
    }
    void finish(
      authClient.signUp.email({ email, password, name: username, username }),
    )
  }

  const signIn = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const target = event.currentTarget
    const form = new FormData(target)
    const who = text(form, 'who').trim()
    const password = text(form, 'password')
    if (!who || !password) {
      setError('Fill in both boxes.')
      return focusBox(target, who ? 'password' : 'who')
    }
    void finish(
      who.includes('@')
        ? authClient.signIn.email({ email: who, password })
        : authClient.signIn.username({ username: who, password }),
    )
  }

  /** Switches between the two forms: a new account, or signing in. */
  const show = (join: boolean) => {
    setJoining(join)
    setError('')
    setProblems({})
  }

  return { joining, busy, error, problems, show, signUp, signIn }
}

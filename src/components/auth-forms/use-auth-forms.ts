import { useState, type SubmitEvent } from 'react'
import { useRouter } from 'next/navigation'
import { flushSync } from 'react-dom'
import { signUpProblems } from './utils'
import { authClient } from '@/lib/auth-client'
import type { SignUpProblems } from './types'

const OFFLINE = 'The shore office is not answering. Try again in a moment.'

const text = (form: FormData, name: string) => String(form.get(name) ?? '')

const focusBox = (form: HTMLFormElement, name: string) =>
  form.querySelector<HTMLInputElement>(`[name=${name}]`)?.focus()

/** Which form is open, and what happens when it is sent. */
export const useAuthForms = () => {
  const router = useRouter()
  const [joining, setJoining] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [problems, setProblems] = useState<SignUpProblems>({})

  const finish = async (
    work: Promise<{ error: { message?: string } | null }>,
  ) => {
    setBusy(true)
    setError('')
    try {
      const result = await work
      if (result.error) setError(result.error.message || OFFLINE)
      else router.refresh()
    } catch {
      setError(OFFLINE)
    }
    setBusy(false)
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

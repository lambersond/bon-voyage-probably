import { PASSWORD_MIN } from '@/constants/account'
import { usernameProblem } from '@/utils/username'
import type { SignUpFields, SignUpProblems } from './types'

export const text = (form: FormData, name: string) =>
  String(form.get(name) ?? '')

export const focusBox = (form: HTMLFormElement, name: string) =>
  form.querySelector<HTMLInputElement>(`[name=${name}]`)?.focus()

/** What is wrong with each box, in player words. Empty means all is well. */
export const signUpProblems = ({
  username,
  email,
  password,
}: SignUpFields): SignUpProblems => {
  const problems: SignUpProblems = {}
  const badName = usernameProblem(username)
  if (badName) problems.username = badName
  if (!/^\S+@\S+\.\S+$/.test(email)) problems.email = 'Check the address.'
  if (password.length < PASSWORD_MIN) {
    problems.password = `Use at least ${PASSWORD_MIN} characters.`
  }
  return problems
}

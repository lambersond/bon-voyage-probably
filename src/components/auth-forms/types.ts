import type { SocialProvider } from '@/types/account'
import type { ApiErrorBody } from '@/types/api'
import type { InputHTMLAttributes } from 'react'

export interface AuthFormsProps {
  /** Companies that can sign a player in. None are set up at first. */
  providers: SocialProvider[]
  /** Why signing in with one of them did not work a moment ago. */
  problem?: string
}

export interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  hint?: string
  problem?: string
}

/** How the button of Google or Discord looks. */
export interface ProviderButton {
  name: string
  logo: string
  /** Of the logo, at a height of 20 pixels. */
  width: number
  className: string
}

/** Why the account service said no, or our own server in front of it. */
export interface AuthProblem extends Partial<ApiErrorBody> {
  code?: string
  message?: string
}

/** What every request to the account service resolves to. */
export interface AuthAnswer {
  error: AuthProblem | null
}

export interface SignUpFields {
  username: string
  email: string
  password: string
}

export type SignUpProblems = Partial<Record<keyof SignUpFields, string>>

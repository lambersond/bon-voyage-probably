import type { InputHTMLAttributes } from 'react'

export interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  hint?: string
  problem?: string
}

export interface SignUpFields {
  username: string
  email: string
  password: string
}

export type SignUpProblems = Partial<Record<keyof SignUpFields, string>>

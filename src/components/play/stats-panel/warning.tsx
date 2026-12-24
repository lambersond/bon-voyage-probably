import type { ReactNode } from 'react'

export function Warning({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <span className='pixel-label bg-coral px-1 pt-1 pb-0.5 text-white'>
      {children}
    </span>
  )
}

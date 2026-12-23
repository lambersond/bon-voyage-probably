import clsx from 'clsx'
import type { ReactNode } from 'react'

/** A large menu button with a line of explanation. */
export function VoyageButton({
  title,
  className,
  onClick,
  children,
}: Readonly<{
  title: string
  className?: string
  onClick: () => void
  children: ReactNode
}>) {
  return (
    <button
      type='button'
      className={clsx('btn', className, 'flex-col !gap-1')}
      onClick={onClick}
    >
      <span className='text-sm'>{title}</span>
      <span className='font-body text-sm font-semibold'>{children}</span>
    </button>
  )
}

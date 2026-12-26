'use client'

import clsx from 'clsx'
import type { Toast } from './types'

export function Toasts({ toasts }: Readonly<{ toasts: readonly Toast[] }>) {
  return (
    <div role='status' className='flex flex-col items-start gap-1.5'>
      {toasts.map(({ id, text, isPrize }) => (
        <p
          key={id}
          className={clsx(
            'pop max-sm:not-first:hidden max-w-[34rem] px-2.5 py-1.5 text-[0.8125rem] leading-snug font-semibold roomy:text-base',
            isPrize ? 'bg-sun text-ink' : 'bg-ink/90 text-paper',
          )}
        >
          {text}
        </p>
      ))}
    </div>
  )
}

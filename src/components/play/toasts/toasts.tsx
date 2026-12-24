'use client'

import clsx from 'clsx'
import { useToasts } from './use-toasts'
import type { GameSession } from '@/game/session'

export function Toasts({
  session,
  notice,
}: Readonly<{
  session: GameSession
  /** Shown first, when the voyage begins. */
  notice?: string
}>) {
  const toasts = useToasts(session, notice)
  return (
    <div role='status' className='flex flex-col items-start gap-1.5'>
      {toasts.map(({ id, text, prize }) => (
        <p
          key={id}
          className={clsx(
            'pop max-sm:not-first:hidden max-w-[34rem] px-2.5 py-1.5 text-[0.8125rem] leading-snug font-semibold roomy:text-base',
            prize ? 'bg-sun text-ink' : 'bg-ink/90 text-paper',
          )}
        >
          {text}
        </p>
      ))}
    </div>
  )
}

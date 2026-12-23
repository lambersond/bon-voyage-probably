'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import clsx from 'clsx'

/** A paper sheet over everything. Esc and the backdrop close it. */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: Readonly<{
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}>) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={clsx(
        'max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] overflow-visible bg-transparent text-ink',
        wide ? 'max-w-3xl' : 'max-w-lg',
      )}
    >
      <div className='sheet pop flex max-h-[calc(100dvh-40px)] flex-col'>
        <div className='flex items-center justify-between gap-3 bg-navy py-2 pr-2 pl-4 text-paper'>
          <h2 className='heading text-xs sm:text-sm'>{title}</h2>
          <button
            type='button'
            onClick={onClose}
            className='btn btn-paper btn-small'
          >
            Close
          </button>
        </div>
        <div className='overflow-y-auto overscroll-contain p-4 sm:p-6'>
          {children}
        </div>
      </div>
    </dialog>
  )
}

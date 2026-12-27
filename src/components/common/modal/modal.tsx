'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import clsx from 'clsx'

/** A paper sheet over everything. Esc and the backdrop close it. */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
  scrolls = false,
}: Readonly<{
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
  /**
   * The arrow keys are for scrolling, even if there are buttons in it. It
   * hangs from the top, so that those stay in place when it gets shorter.
   */
  scrolls?: boolean
}>) {
  const ref = useRef<HTMLDialogElement>(null)
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // The arrow keys only scroll what has the focus. In a menu, a button
    // keeps it, for Enter.
    const { scrollHeight = 0, clientHeight = 0 } = page.current ?? {}
    const isMenu = !scrolls && Boolean(page.current?.querySelector('button'))
    if (!isMenu && scrollHeight > clientHeight) page.current?.focus()
    return () => dialog?.close()
  }, [scrolls])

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
        scrolls && 'mt-3',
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
        <div
          ref={page}
          role='document'
          tabIndex={0}
          className='more-below overflow-y-auto overscroll-contain p-4 sm:p-6'
        >
          {children}
        </div>
      </div>
    </dialog>
  )
}

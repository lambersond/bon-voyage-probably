/** Advice about staying well, at the moment it is needed. */
export function Tips({
  text,
  onMore,
}: Readonly<{ text?: string; onMore: () => void }>) {
  return (
    // Always there, because screen readers only notice what changes in it.
    <div role='status'>
      {text && (
        <p className='pop max-w-[34rem] border-l-4 border-sky bg-navy/95 px-2.5 py-1.5 text-[0.8125rem] leading-snug font-semibold text-paper roomy:text-base'>
          {text}{' '}
          <button
            type='button'
            className='pointer-events-auto text-sun underline underline-offset-3'
            onClick={onMore}
          >
            More<span className='pointer-coarse:hidden'> (H)</span>
          </button>
        </p>
      )}
    </div>
  )
}

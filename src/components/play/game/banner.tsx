import clsx from 'clsx'

/** What is going on or what comes next, along the bottom of the picture. */
export function Banner({
  label,
  time,
  isUrgent = false,
}: Readonly<{ label: string; time?: string; isUrgent?: boolean }>) {
  return (
    <p
      role={isUrgent ? 'alert' : undefined}
      className={clsx(
        'font-pixel flex w-full items-center justify-center gap-3 px-2 pt-2.5 pb-2 text-center text-[0.625rem] leading-relaxed text-white @max-[330px]:py-1 roomy:text-sm',
        isUrgent ? 'bg-coral' : 'bg-lagoon',
      )}
    >
      {/* Pixel letters are wide. In a small picture they take three lines. */}
      <span className='@max-[330px]:font-body @max-[330px]:text-xs @max-[330px]:leading-tight @max-[330px]:font-semibold'>
        {label}
      </span>
      {time && (
        <span className='bg-ink px-2 pt-1.5 pb-1 whitespace-nowrap text-sun'>
          {time}
        </span>
      )}
    </p>
  )
}

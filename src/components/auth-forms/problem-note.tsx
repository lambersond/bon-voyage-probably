/** The end of a form can be below the edge of the window. */
const comeIntoView = (note: HTMLElement | null) => {
  // Whoever has scrolled past it is not pulled back up.
  if (!note || note.getBoundingClientRect().top < 0) return
  note.scrollIntoView({ block: 'nearest' })
}

/** What went wrong with the whole form, read out as soon as it appears. */
export function ProblemNote({ text }: Readonly<{ text: string }>) {
  return (
    <p
      ref={comeIntoView}
      role='alert'
      className='mt-4 scroll-m-4 border-4 border-coral p-3 font-bold text-maroon'
    >
      {text}
    </p>
  )
}

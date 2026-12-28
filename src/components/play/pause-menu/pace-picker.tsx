import clsx from 'clsx'
import { PACES } from '@/core'

/** How much of the day a walk takes. */
export function PacePicker({
  pace,
  onPick,
}: Readonly<{ pace: number; onPick: (pace: number) => void }>) {
  return (
    <fieldset className='border-4 border-teak p-3 pt-1.5'>
      <legend className='pixel-label px-1.5'>Steps per minute</legend>
      <div className='flex gap-2.5'>
        {PACES.map(steps => (
          <label
            key={steps}
            className={clsx(
              'btn btn-small flex-1 has-focus-visible:outline-3 has-focus-visible:outline-offset-6 has-focus-visible:outline-ink',
              steps !== pace && 'btn-paper',
            )}
          >
            <input
              type='radio'
              name='pace'
              className='sr-only'
              value={steps}
              checked={steps === pace}
              onChange={() => onPick(steps)}
            />
            {steps}
          </label>
        ))}
      </div>
      <p className='mt-1.5 text-sm text-slate'>
        The more steps you get per minute, the easier your day. During a
        countdown, the change has to wait.
      </p>
    </fieldset>
  )
}

import clsx from 'clsx'
import type { GoalView } from '@/core'

const STATUS: Record<GoalView['status'], { mark: string; word: string }> = {
  open: { mark: '', word: 'Still open' },
  done: { mark: 'x', word: 'Done' },
  missed: { mark: '-', word: 'Missed' },
}

const note = ({ status, hint, points, opensAt }: GoalView, clock?: number) => {
  if (status === 'open') {
    return clock !== undefined && clock >= opensAt ? `Now: ${hint}` : hint
  }
  return status === 'done' ? `Done, ${points} points` : 'Missed'
}

export function GoalList({
  goals,
  clock,
  onPaper = false,
}: Readonly<{
  goals: GoalView[]
  /** The time, to mark what can be done now. */
  clock?: number
  /** Colors for a light background. */
  onPaper?: boolean
}>) {
  return (
    <ul className='space-y-2'>
      {goals.map(goal => (
        <li key={goal.id} className='flex gap-2.5'>
          <span
            aria-hidden
            className={clsx(
              'mt-0.5 grid size-4 flex-none place-items-center border-2',
              'font-pixel text-[0.625rem] leading-none',
              onPaper ? 'border-ink' : 'border-silver',
              goal.status === 'done' && 'bg-lime text-ink',
            )}
          >
            {STATUS[goal.status].mark}
          </span>
          <span className='min-w-0 text-sm leading-tight'>
            <span
              className={clsx(
                'font-bold',
                goal.status !== 'open' && 'opacity-80',
              )}
            >
              {goal.label}
            </span>
            <span className='sr-only'>. {STATUS[goal.status].word}. </span>
            <span
              className={clsx(
                'mt-0.5 block text-[0.8125rem]',
                onPaper ? 'text-slate' : 'text-silver',
              )}
            >
              {note(goal, clock)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

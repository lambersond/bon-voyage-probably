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

const Row = ({
  goal,
  clock,
  isPicked,
  onPaper,
}: Readonly<{
  goal: GoalView
  clock?: number
  isPicked: boolean
  onPaper: boolean
}>) => (
  <>
    <span
      aria-hidden
      className={clsx(
        'mt-0.5 grid size-4 flex-none place-items-center border-2',
        'font-pixel text-[0.625rem] leading-none',
        onPaper ? 'border-ink' : 'border-silver',
        goal.status === 'done' && 'bg-lime text-ink',
        isPicked && 'bg-sun text-ink',
      )}
    >
      {isPicked ? '>' : STATUS[goal.status].mark}
    </span>
    <span className='min-w-0 text-sm leading-tight'>
      <span
        className={clsx(
          'font-bold',
          goal.status !== 'open' && 'opacity-80',
          isPicked && !onPaper && 'text-sun',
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
  </>
)

export function GoalList({
  goals,
  clock,
  picked,
  onPick,
  onPaper = false,
}: Readonly<{
  goals: GoalView[]
  /** The time, to mark what can be done now. */
  clock?: number
  /** The id of the goal that the arrow leads to. */
  picked?: string
  onPick: (id: string) => void
  /** Colors for a light background. */
  onPaper?: boolean
}>) {
  const isAnyOpen = goals.some(({ status }) => status === 'open')
  return (
    <>
      {isAnyOpen && (
        <p
          className={clsx(
            'mb-1 text-[0.8125rem] leading-tight',
            onPaper ? 'text-slate' : 'text-silver',
          )}
        >
          Pick one to be led to it.
        </p>
      )}
      <ul className='-mx-1.5'>
        {goals.map(goal => {
          const isPicked = goal.status === 'open' && goal.id === picked
          const row = (
            <Row
              goal={goal}
              clock={clock}
              isPicked={isPicked}
              onPaper={onPaper}
            />
          )
          return (
            <li key={goal.id}>
              {goal.status === 'open' ? (
                <button
                  type='button'
                  aria-pressed={isPicked}
                  className={clsx(
                    'flex w-full cursor-pointer gap-2.5 px-1.5 py-0.75 text-left',
                    onPaper ? 'hover:bg-ink/10' : 'hover:bg-white/10',
                  )}
                  onClick={() => onPick(goal.id)}
                >
                  {row}
                </button>
              ) : (
                <div className='flex gap-2.5 px-1.5 py-0.75'>{row}</div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

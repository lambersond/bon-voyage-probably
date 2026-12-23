import clsx from 'clsx'
import type { DialogueView } from '@/core'
import type { RefObject } from 'react'

const rowColors = (isDisabled: boolean, isPicked: boolean) => {
  if (isDisabled) return 'cursor-not-allowed text-slate'
  return isPicked ? 'bg-navy text-paper' : 'hover:bg-teak/40'
}

export function ChoiceList({
  choices,
  picked,
  buttons,
  list,
  onPick,
  onChoose,
}: Readonly<{
  choices: DialogueView['choices']
  /** The highlighted answer. None until the player points at one. */
  picked?: number
  /** Filled in here, so the keyboard can move the focus. */
  buttons: RefObject<(HTMLButtonElement | null)[]>
  list: RefObject<HTMLOListElement | null>
  onPick: (index: number) => void
  onChoose: (index: number) => void
}>) {
  return (
    <ol
      ref={list}
      tabIndex={-1}
      className='more-below mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain border-t-4 border-dashed border-teak outline-none'
    >
      {choices.map((choice, i) => (
        <li key={i}>
          <button
            type='button'
            ref={el => {
              buttons.current[i] = el
            }}
            aria-disabled={choice.disabled}
            onClick={() => onChoose(i)}
            onFocus={() => !choice.disabled && onPick(i)}
            // Not on enter: a mouse at rest must not pick an answer.
            onPointerMove={() => !choice.disabled && onPick(i)}
            className={clsx(
              'flex w-full items-start gap-3 px-3 py-2 text-left outline-none roomy:px-5',
              rowColors(choice.disabled === true, i === picked),
            )}
          >
            <span
              className={clsx(
                'pixel-label mt-0.5 flex-none px-1.5 pt-1.5 pb-1',
                i === picked && !choice.disabled
                  ? 'bg-sun text-ink'
                  : 'bg-teak/60 text-ink',
              )}
            >
              {i + 1}
            </span>
            <span className='min-w-0'>
              <span
                className={clsx(
                  'block leading-tight font-bold',
                  choice.disabled && 'line-through',
                )}
              >
                {choice.label}
              </span>
              {choice.hint && (
                <span className='block text-sm leading-snug'>
                  {choice.hint}
                </span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}

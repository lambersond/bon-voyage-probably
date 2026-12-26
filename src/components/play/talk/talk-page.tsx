import clsx from 'clsx'
import { ChoiceList } from './choice-list'
import { Portrait } from './portrait'
import { useTalkPage } from './use-talk-page'
import type { TalkHandle } from './types'
import type { DialogueView, GameState } from '@/core'
import type { GameSession } from '@/game/session'
import type { Ref } from 'react'

/** One page of a conversation. Give it a new key for every page. */
export function TalkPage({
  session,
  dialogue,
  state,
  ref,
}: Readonly<{
  session: GameSession
  dialogue: DialogueView
  state: GameState
  ref: Ref<TalkHandle>
}>) {
  const { speaker, choices } = dialogue
  const {
    text,
    isLast,
    done,
    asking,
    shown,
    picked,
    setPicked,
    buttons,
    list,
    choose,
    readOn,
  } = useTalkPage(session, dialogue, ref)
  const goOn = isLast ? 'OK' : 'Next'

  return (
    <div
      className={clsx(
        'sheet flex min-h-0 w-full text-ink',
        !asking && 'cursor-pointer',
      )}
      onClick={event => {
        if (!(event.target as HTMLElement).closest('button')) readOn()
      }}
    >
      <div className='flex w-20 flex-none flex-col items-center gap-3 bg-pool/35 px-2 pt-6 pb-3 roomy:w-28'>
        <Portrait speaker={speaker} state={state} />
      </div>
      <div className='tear-y flex min-w-0 flex-1 flex-col'>
        <div className='flex-none px-3 pt-3 roomy:px-5 roomy:pt-4'>
          {speaker && (
            <p className='pixel-label text-maroon roomy:text-xs'>{speaker}</p>
          )}
          <p
            aria-hidden
            className={clsx(
              'text-base leading-snug font-semibold roomy:text-xl roomy:leading-snug',
              speaker && 'mt-1.5',
              // Room for three lines, so short pages do not make it jump.
              !isLast || choices.length === 0
                ? 'min-h-[4.2em]'
                : 'min-h-[2.8em]',
            )}
          >
            {text.slice(0, shown)}
            {!done && <span className='opacity-0'>{text.slice(shown)}</span>}
          </p>
        </div>
        {asking && (
          <ChoiceList
            choices={choices}
            picked={picked}
            buttons={buttons}
            list={list}
            onPick={setPicked}
            onChoose={choose}
          />
        )}
        {!asking && (
          <div className='flex justify-end px-3 pb-3 roomy:px-5'>
            <button
              type='button'
              onClick={readOn}
              className='pixel-label bg-coral px-3 pt-2.5 pb-2 text-white'
            >
              {done ? goOn : 'Skip'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

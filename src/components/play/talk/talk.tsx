'use client'

import { TalkPage } from './talk-page'
import { pageId } from './utils'
import type { TalkHandle } from './types'
import type { DialogueView, GameState } from '@/core'
import type { GameSession } from '@/game/session'
import type { Ref } from 'react'

/** The current conversation, laid out like a ticket with a stub. */
export function Talk({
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
  return (
    <div className='talk pop' data-talk>
      <p className='sr-only' aria-live='assertive'>
        {dialogue.speaker ? `${dialogue.speaker}: ` : ''}
        {dialogue.pages[dialogue.page]}
      </p>
      <TalkPage
        key={pageId(dialogue)}
        session={session}
        dialogue={dialogue}
        state={state}
        ref={ref}
      />
    </div>
  )
}

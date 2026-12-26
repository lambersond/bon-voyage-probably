'use client'

import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { BagStrip } from '../bag'
import { GoalList } from '../goal-list'
import { ShipView } from '../ship-view'
import { StatsPanel } from '../stats-panel'
import { Talk, type TalkHandle } from '../talk'
import { Tips, useTip } from '../tips'
import { Toasts, useToasts } from '../toasts'
import { TopBar } from '../top-bar'
import { TouchControls } from '../touch-controls'
import { DeckSign } from './deck-sign'
import { FirstSteps } from './first-steps'
import { GamePanel } from './game-panel'
import { useControls } from './use-controls'
import { useGame } from './use-game'
import { usePace } from './use-pace'
import { usePastime } from './use-pastime'
import { useRepeatGuard } from './use-repeat-guard'
import { useWakeLock } from './use-wake-lock'
import { useWalker } from './use-walker'
import { ViewOverlay } from './view-overlay'
import {
  deckAt,
  describeTarget,
  favorViews,
  HOME,
  waitMinutes,
  wayHome,
} from '@/core'
import { canBeRanked, type GameSession } from '@/game/session'
import type { PanelName } from './types'

export function Game({
  session,
  notice,
  onLeave,
  onAbandon,
}: Readonly<{
  session: GameSession
  notice?: string
  onLeave: () => void
  onAbandon: () => void
}>) {
  const state = useGame(session)
  const { walker, brisk, changeBrisk } = useWalker(session)
  const { pace, changePace } = usePace(session, state)
  const [panel, setPanel] = useState<PanelName>()
  const [picked, setPicked] = useState<string>()
  const [ready, setReady] = useState(false)
  const talk = useRef<TalkHandle>(null)
  const view = useRef<HTMLDivElement>(null)

  const { dialogue, goals, pastime } = state
  const talking = ready && dialogue !== undefined
  const free = ready && !talking && panel === undefined

  // Whoever was led home and is there is not sent back at the door.
  const home = wayHome(state, picked)
  if (picked === HOME && !home) setPicked(undefined)

  // One text at a time, or together they cover the player on a phone.
  const toasts = useToasts(session, notice)
  const isQuiet = free && toasts.length === 0
  const { tip, readIn } = useTip(state, isQuiet && !state.urgent)
  const openPanel = (name: PanelName | undefined) => {
    if (name) readIn(name)
    setPanel(name)
  }
  const focusView = () => view.current?.focus({ preventScroll: true })
  const pick = (id: string) => {
    setPicked(id === picked ? undefined : id)
    setPanel(undefined)
    focusView()
  }

  const repeatGuard = useRepeatGuard(talk)
  useControls({ walker, talk, talking, panel, setPanel: openPanel })

  // Whenever nothing else wants the keyboard, the ship gets it back.
  useEffect(() => {
    if (free) focusView()
  }, [free])

  const isResting = free && pastime !== undefined
  usePastime(walker, isResting)
  useWakeLock(isResting)

  return (
    <div className={clsx('play', talking && 'talking')} {...repeatGuard}>
      <TopBar
        state={state}
        unranked={!canBeRanked(session.info)}
        onPause={() => setPanel('pause')}
        onMap={() => setPanel('map')}
        onGoals={() => setPanel('goals')}
        onBag={() => openPanel('bag')}
        onWait={() => {
          walker.wait()
          focusView()
        }}
      />

      <ShipView
        session={session}
        walker={walker}
        picked={picked}
        viewRef={view}
        onReady={() => setReady(true)}
        below={
          talking && (
            <Talk
              ref={talk}
              session={session}
              dialogue={dialogue}
              state={state}
            />
          )
        }
      >
        <ViewOverlay state={state} isReady={ready} picked={picked} />
        <div className='pointer-events-none absolute inset-x-2 top-2 z-10 flex flex-col items-start gap-1.5'>
          {ready && <DeckSign deck={deckAt(state.ship, state.player)} />}
          {isQuiet && !tip && <FirstSteps actions={session.actions} />}
          <Tips tip={tip} onMore={openPanel} />
          <Toasts toasts={toasts} />
        </div>
      </ShipView>

      <div className='play-side'>
        <StatsPanel
          session={session}
          state={state}
          onHealth={() => openPanel('health')}
        />
        <BagStrip bag={state.bag} onOpen={() => openPanel('bag')} />
        <section
          aria-label='Your list for today'
          className='play-goals min-h-0 flex-1 overflow-y-auto bg-navy px-3 py-2'
        >
          <h2 className='pixel-label mb-1 text-sun'>Your list for today</h2>
          <GoalList
            goals={goals}
            favors={favorViews(state)}
            home={home}
            clock={state.clock}
            picked={picked}
            onPick={pick}
          />
        </section>
      </div>

      <TouchControls
        walker={walker}
        prompt={describeTarget(state)}
        waitMinutes={waitMinutes(state)}
      />

      {panel && (
        <GamePanel
          key={panel}
          panel={panel}
          session={session}
          state={state}
          walking={{ brisk, changeBrisk, pace, changePace }}
          picked={picked}
          onPick={pick}
          onOpen={openPanel}
          onClose={() => setPanel(undefined)}
          onLeave={onLeave}
          onAbandon={onAbandon}
        />
      )}
    </div>
  )
}

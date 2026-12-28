import clsx from 'clsx'
import { Banner } from './banner'
import { DeckSign } from './deck-sign'
import { leadOf, timeOf } from './utils'
import { deckAt, describeTarget, type GameState } from '@/core'
import { sceneFor } from '@/game/deck/scene-picture'

/** On top of the ship: what is going on, and what the E key would do. */
export function ViewOverlay({
  state,
  isReady,
  picked,
}: Readonly<{
  state: GameState
  isReady: boolean
  /** The id of the goal or favor that the arrow leads to. */
  picked?: string
}>) {
  const { dialogue, pastime, player, ship, urgent } = state
  const lead = leadOf(state, picked)
  const prompt = describeTarget(state)
  const scene = sceneFor(state)
  const isBusy = Boolean(dialogue ?? urgent ?? pastime)
  return (
    <>
      {!isReady && (
        <p className='font-pixel absolute inset-0 grid place-items-center bg-navy text-xs text-paper'>
          Lowering the gangway...
        </p>
      )}
      {isReady && scene && (
        <div role='img' aria-label={scene.alt} className='absolute inset-0' />
      )}
      <div className='absolute inset-x-0 bottom-0 z-10 flex flex-col items-center'>
        {/* Down here it does not push remarks onto the player. */}
        {isReady && <DeckSign deck={deckAt(ship, player)} />}
        {isReady && prompt && (
          <p className='mb-2 flex max-w-full items-center gap-2 bg-ink/90 py-1 pr-3 pl-1.5 text-sm leading-tight font-semibold text-balance text-paper @max-[330px]:mb-1 roomy:mb-3 roomy:text-base'>
            <kbd className='font-pixel flex-none bg-sun px-1.5 pt-1.5 pb-1 text-[0.625rem] leading-none text-ink'>
              <span className='pointer-coarse:hidden'>E</span>
              <span className='hidden pointer-coarse:inline'>Use</span>
            </kbd>
            {prompt}
          </p>
        )}
        {urgent && !scene && (
          <Banner
            isUrgent
            label={urgent.label}
            time={`${urgent.minutesLeft} min`}
          />
        )}
        {pastime && <Banner label={pastime.label} time={timeOf(pastime)} />}
        {lead && !isBusy && (
          // A small picture has room for this or the prompt, and a very small
          // one only for the prompt.
          <div
            className={clsx(
              'w-full @max-[250px]:hidden',
              prompt && '@max-[500px]:hidden',
            )}
          >
            <Banner {...lead} />
          </div>
        )}
      </div>
    </>
  )
}

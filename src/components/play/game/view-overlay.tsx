import clsx from 'clsx'
import { lightAt, sceneFor } from './utils'
import { describeTarget, type GameState } from '@/core'

/** On top of the ship: a scene, a countdown, and what the E key would do. */
export function ViewOverlay({
  state,
  isReady,
}: Readonly<{ state: GameState; isReady: boolean }>) {
  const { clock, urgent } = state
  const prompt = describeTarget(state)
  const scene = sceneFor(state)
  return (
    <>
      {!isReady && (
        <p className='font-pixel absolute inset-0 grid place-items-center bg-navy text-xs text-paper'>
          Lowering the gangway...
        </p>
      )}
      {isReady && scene && (
        <div
          className={clsx('appear absolute isolate', scene.place)}
          style={scene.isDaylit ? { background: lightAt(clock) } : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image blurs pixel art */}
          <img
            src={scene.url}
            alt={scene.alt}
            className='pixelated size-full mix-blend-multiply'
          />
        </div>
      )}
      {urgent && !scene && (
        <p
          role='alert'
          className='font-pixel absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-3 bg-coral px-2 pt-2.5 pb-2 text-center text-[0.625rem] leading-relaxed text-white roomy:text-sm'
        >
          <span>{urgent.label}</span>
          <span className='bg-ink px-2 pt-1.5 pb-1 whitespace-nowrap text-sun'>
            {urgent.minutesLeft} min
          </span>
        </p>
      )}
      {isReady && prompt && (
        <p
          className={clsx(
            'absolute left-1/2 z-10 flex w-max max-w-full -translate-x-1/2 items-center gap-2 bg-ink/90 py-1 pr-3 pl-1.5 text-sm font-semibold whitespace-nowrap text-paper roomy:text-base',
            urgent ? 'bottom-12 roomy:bottom-16' : 'bottom-2 roomy:bottom-3',
          )}
        >
          <kbd className='font-pixel flex-none bg-sun px-1.5 pt-1.5 pb-1 text-[0.625rem] leading-none text-ink'>
            <span className='pointer-coarse:hidden'>E</span>
            <span className='hidden pointer-coarse:inline'>Use</span>
          </kbd>
          <span className='truncate'>{prompt}</span>
        </p>
      )}
    </>
  )
}

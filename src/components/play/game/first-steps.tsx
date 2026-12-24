import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { loadSettings, saveSettings } from '@/game/voyage'
import type { Action } from '@/core'

const KEY = 'font-pixel bg-sun px-1.5 pt-1.5 pb-1 text-[0.625rem] text-ink'

/** How to play, until the player has walked and used something once. */
export function FirstSteps({
  actions,
}: Readonly<{ actions: readonly Action[] }>) {
  const [isNew] = useState(() => !loadSettings().taught)
  const hasWalked = actions.some(({ t }) => t === 'move')
  const hasUsed = actions.some(({ t }) => t === 'interact')
  const isTaught = hasWalked && hasUsed

  useEffect(() => {
    if (isTaught) saveSettings({ taught: true })
  }, [isTaught])

  if (!isNew || isTaught) return
  // On a small screen, all of it at once would cover the player.
  const later = !hasWalked && 'cramped:hidden'
  return (
    <div className='flex flex-col gap-1.5 bg-ink/90 px-3 py-2 text-sm leading-tight font-semibold text-paper @max-[330px]:px-2 @max-[330px]:py-1 @max-[330px]:text-xs roomy:text-base'>
      {!hasWalked && (
        <p>
          <span className='pointer-coarse:hidden'>
            <kbd className={KEY}>W A S D</kbd> or arrows to walk
          </span>
          <span className='hidden pointer-coarse:inline'>
            Hold the pad to walk
          </span>
        </p>
      )}
      <p className={clsx(later)}>
        <span className='pointer-coarse:hidden'>
          <kbd className={KEY}>E</kbd> to talk and use things
        </span>
        <span className='hidden pointer-coarse:inline'>
          Press Use to talk and use things
        </span>
      </p>
      <p className={clsx('pointer-coarse:hidden', later)}>
        <kbd className={KEY}>M</kbd> for the map
      </p>
      <p className={clsx('@max-[250px]:hidden', later)}>
        <span className='pointer-coarse:hidden'>
          <kbd className={KEY}>H</kbd> for how to stay healthy
        </span>
        <span className='hidden pointer-coarse:inline'>
          Tap ? for how to stay healthy
        </span>
      </p>
    </div>
  )
}

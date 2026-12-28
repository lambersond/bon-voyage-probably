'use client'

import { useState } from 'react'
import { PacePicker } from './pace-picker'
import type { Walking } from './types'

export function PauseMenu({
  walking,
  standing,
  onResume,
  onHelp,
  onHealth,
  onLeave,
  onAbandon,
}: Readonly<{
  walking: Walking
  /** Said when this voyage cannot count. */
  standing?: string
  onResume: () => void
  onHelp: () => void
  onHealth: () => void
  onLeave: () => void
  onAbandon: () => void
}>) {
  const [sure, setSure] = useState(false)
  const { brisk, changeBrisk, pace, changePace } = walking
  return (
    <div className='flex flex-col gap-3'>
      <button type='button' autoFocus className='btn' onClick={onResume}>
        Back to the ship
      </button>
      <button type='button' className='btn btn-paper' onClick={onHelp}>
        How to play
      </button>
      <button type='button' className='btn btn-paper' onClick={onHealth}>
        How to stay healthy
      </button>
      <button
        type='button'
        className='btn btn-paper'
        aria-pressed={brisk}
        onClick={() => changeBrisk(!brisk)}
      >
        Walking speed: {brisk ? 'brisk' : 'relaxed'}
      </button>
      <PacePicker pace={pace} onPick={changePace} />
      <button type='button' className='btn btn-paper' onClick={onLeave}>
        Save and go to the title screen
      </button>
      {sure ? (
        <div className='border-4 border-dashed border-coral p-3 text-center'>
          <p className='mb-2'>
            Give up on this voyage? It won&apos;t be ranked.
          </p>
          <div className='flex flex-wrap justify-center gap-3'>
            <button type='button' className='btn btn-coral' onClick={onAbandon}>
              Give up
            </button>
            <button
              type='button'
              className='btn btn-paper'
              onClick={() => setSure(false)}
            >
              Keep going
            </button>
          </div>
        </div>
      ) : (
        <button
          type='button'
          className='btn btn-coral'
          onClick={() => setSure(true)}
        >
          Give up this voyage
        </button>
      )}
      <p className='text-sm text-slate'>
        Your place is saved on this device as you play. {standing}
      </p>
    </div>
  )
}

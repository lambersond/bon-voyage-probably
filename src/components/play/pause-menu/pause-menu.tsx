'use client'

import { useState } from 'react'

export function PauseMenu({
  brisk,
  unranked,
  onBrisk,
  onResume,
  onHelp,
  onLeave,
  onAbandon,
}: Readonly<{
  brisk: boolean
  unranked: boolean
  onBrisk: (brisk: boolean) => void
  onResume: () => void
  onHelp: () => void
  onLeave: () => void
  onAbandon: () => void
}>) {
  const [sure, setSure] = useState(false)
  return (
    <div className='flex flex-col gap-3'>
      <button type='button' autoFocus className='btn' onClick={onResume}>
        Back to the ship
      </button>
      <button type='button' className='btn btn-paper' onClick={onHelp}>
        How to play
      </button>
      <button
        type='button'
        className='btn btn-paper'
        aria-pressed={brisk}
        onClick={() => onBrisk(!brisk)}
      >
        Walking: {brisk ? 'brisk' : 'relaxed'}
      </button>
      <button type='button' className='btn btn-paper' onClick={onLeave}>
        Save and go to the title
      </button>
      {sure ? (
        <div className='border-4 border-dashed border-coral p-3 text-center'>
          <p className='mb-2'>Give up on this voyage? It will not be ranked.</p>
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
        Your place is saved on this device as you play.
        {unranked && ' This voyage is not ranked.'}
      </p>
    </div>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Modal } from '../common/modal'
import { Help } from '../help'
import { UnsentVoyages } from './unsent-voyages'
import { VoyageButton } from './voyage-button'
import { SITE_LINKS } from '@/constants/site'
import { formatClock } from '@/core'
import { resumeVoyage, savedVoyage, startVoyage } from '@/game/voyage'
import type { RunMode } from '@/types/api'

export function TitleMenu() {
  const router = useRouter()
  const [saved] = useState(savedVoyage)
  const [asking, setAsking] = useState<RunMode>()
  const [help, setHelp] = useState(false)

  const start = (mode: RunMode) => {
    setAsking(undefined)
    void startVoyage(mode)
    router.push('/play')
  }
  const pick = (mode: RunMode) => (saved ? setAsking(mode) : start(mode))
  const resume = () => {
    if (resumeVoyage()) router.push('/play')
  }

  return (
    <>
      <div className='flex flex-col gap-2.5'>
        {saved && (
          <VoyageButton title='Resume' className='btn-coral' onClick={resume}>
            {saved.mode === 'daily' ? 'Daily' : 'Free'} voyage,{' '}
            {formatClock(saved.state.clock)}
          </VoyageButton>
        )}
        <div className='grid gap-2.5 min-[430px]:grid-cols-2'>
          <VoyageButton title='Daily voyage' onClick={() => pick('daily')}>
            Today, same ship for all
          </VoyageButton>
          <VoyageButton title='Free voyage' onClick={() => pick('free')}>
            A new ship every time
          </VoyageButton>
        </div>
      </div>
      <nav
        aria-label='Site'
        className='mt-3 flex flex-wrap justify-center bg-ink px-2'
      >
        <button
          type='button'
          onClick={() => setHelp(true)}
          className='pixel-label px-2 py-3.5 text-paper hover:text-sun'
        >
          How to play
        </button>
        {SITE_LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className='pixel-label px-2 py-3.5 text-paper hover:text-sun'
          >
            {label}
          </Link>
        ))}
      </nav>
      <UnsentVoyages />
      {help && (
        <Modal title='How to play' onClose={() => setHelp(false)}>
          <Help />
        </Modal>
      )}
      {asking && (
        <Modal title='New voyage' onClose={() => setAsking(undefined)}>
          <p>
            You are still aboard the {saved?.state.ship.name}. A new voyage
            replaces that one.
          </p>
          <div className='mt-4 flex flex-wrap gap-3'>
            <button
              type='button'
              className='btn btn-coral'
              onClick={() => start(asking)}
            >
              Start a new one
            </button>
            <button
              type='button'
              className='btn btn-paper'
              onClick={() => setAsking(undefined)}
            >
              Never mind
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

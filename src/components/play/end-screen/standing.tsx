'use client'

import Link from 'next/link'
import { retryDelivery, type Delivery } from '@/game/voyage'
import { authClient } from '@/lib/auth-client'
import { formatDate } from '@/utils/format'
import { utcDate } from '@/utils/utc-date'
import type { VoyageMode } from '@/game/session'

/** A daily voyage counts for the day it began, which may be over by now. */
function boardOf(mode: VoyageMode, date = utcDate()) {
  if (mode !== 'daily') {
    return { name: 'of all time', href: '/leaderboard?board=all' }
  }
  return date === utcDate()
    ? { name: 'today', href: '/leaderboard' }
    : {
        name: `on the board for ${formatDate(new Date(date))}`,
        href: `/leaderboard?date=${date}`,
      }
}

/** What those who are not on the leaderboard can do about it. */
function Unlisted() {
  const player = authClient.useSession().data?.user
  if (!player || player.username) return
  const isGuest = player.isAnonymous === true
  return (
    <div className='bg-pool/35 p-3'>
      <p>
        {isGuest
          ? 'Saved, but only this browser can find it again. Make an account to keep it and to appear on the leaderboard.'
          : 'Saved to your account. Choose a public name to appear on the leaderboard.'}
      </p>
      <Link href='/account' className='btn btn-lagoon mt-2'>
        {isGuest ? 'Make an account' : 'Choose a name'}
      </Link>
    </div>
  )
}

/** Whether the server has the score, and where it ranks. */
export function Standing({
  delivery,
  mode,
}: Readonly<{ delivery: Delivery; mode: VoyageMode }>) {
  if (delivery.kind === 'sending') {
    return <p>Sending your bill to the shore office...</p>
  }
  if (delivery.kind === 'unsent') {
    return (
      <div className='border-4 border-dashed border-coral p-3'>
        <p>
          <strong>Not ranked.</strong> This score was worked out on your device
          only. {delivery.message}
        </p>
        {delivery.retry && (
          <>
            <p className='mt-1 text-sm'>
              The voyage is kept on this device until it is sent.
            </p>
            <button
              type='button'
              className='btn btn-lagoon mt-3'
              onClick={() => void retryDelivery()}
            >
              Send again
            </button>
          </>
        )}
      </div>
    )
  }
  const { rank, dailyDate } = delivery.response
  const board = boardOf(mode, dailyDate)
  return (
    <div className='space-y-3'>
      {rank !== undefined && (
        <p>
          Your best voyage is number{' '}
          <strong className='font-pixel text-maroon'>{rank}</strong>{' '}
          {board.name}.{' '}
          <Link className='link' href={board.href}>
            See the board
          </Link>
        </p>
      )}
      <Unlisted />
    </div>
  )
}

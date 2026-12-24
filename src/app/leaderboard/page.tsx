import clsx from 'clsx'
import Link from 'next/link'
import { connection } from 'next/server'
import { boardsOn, introFor, unlistedHint } from './utils'
import { LeaderboardTable } from '@/components/leaderboard-table'
import { SitePage } from '@/components/site-page'
import { getSession } from '@/server/auth'
import { leaderboardService } from '@/server/leaderboard'
import { isUtcDate, utcDate } from '@/utils/utc-date'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Leaderboard' }

export default async function LeaderboardPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{
    board?: string | string[]
    date?: string | string[]
  }>
}>) {
  await connection()
  const query = await searchParams
  const boards = boardsOn(Date.now())
  const today = utcDate()
  const asked = typeof query.date === 'string' ? query.date : today
  const date = isUtcDate(asked) ? asked : today
  const shown = query.board === 'all' ? 'all' : date
  const [rows, session] = await Promise.all([
    leaderboardService.getLeaderboard({
      board: shown === 'all' ? 'all' : 'daily',
      date,
      limit: 50,
    }),
    getSession(),
  ])
  const hint = unlistedHint(session?.isGuest === false)

  return (
    <SitePage title='Leaderboard' intro={introFor(shown, today)}>
      <nav aria-label='Boards' className='flex flex-wrap gap-2'>
        {boards.map(({ id, href, label }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === shown ? 'page' : undefined}
            className={clsx('btn btn-small', id !== shown && 'btn-paper')}
          >
            {label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className='mt-6 border-4 border-dashed border-teak p-6 text-center'>
          <p className='font-bold'>
            {shown === 'all' || shown === today
              ? 'Nobody has reported back yet.'
              : 'Nobody reported back from that ship.'}
          </p>
          {(shown === 'all' || shown === today) && (
            <Link href='/play' className='btn btn-coral mt-3'>
              Be the first
            </Link>
          )}
        </div>
      ) : (
        <LeaderboardTable rows={rows} username={session?.username} />
      )}
      {!session?.username && (
        <p className='mt-6'>
          {hint.why}{' '}
          <Link href='/account' className='link'>
            {hint.link}
          </Link>{' '}
          {hint.promise}
        </p>
      )}
    </SitePage>
  )
}

import Link from 'next/link'
import { ACHIEVEMENTS } from '@/core'
import { causeName, formatDate, formatScore, outcomeName } from '@/utils/format'
import type { Profile } from '@/server/profile'

/** Totals and the latest voyages of one player. */
export function ProfileSummary({ profile }: Readonly<{ profile: Profile }>) {
  const { runs, survived, bestScore, unlocked, recentRuns } = profile
  const totals = [
    ['Voyages', runs],
    ['Survived', survived],
    ['Best score', bestScore === undefined ? '-' : formatScore(bestScore)],
    ['Badges', `${unlocked.length} of ${ACHIEVEMENTS.length}`],
  ]
  return (
    <section>
      <dl className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        {totals.map(([label, value]) => (
          <div key={label} className='border-t-4 border-coral pt-2'>
            <dt className='pixel-label text-slate'>{label}</dt>
            <dd className='font-pixel mt-1 text-sm sm:text-base'>{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className='heading mt-8 text-sm'>Latest voyages</h2>
      {recentRuns.length === 0 ? (
        <p className='mt-2'>
          None yet.{' '}
          <Link className='link' href='/play'>
            Go take one
          </Link>
          .
        </p>
      ) : (
        <ul className='mt-2'>
          {recentRuns.map(run => (
            <li
              key={run.id}
              className='flex items-start justify-between gap-4 border-t-4 border-dashed border-teak py-3 first:border-t-0'
            >
              <div className='min-w-0'>
                <p className='font-bold'>{run.epitaph}</p>
                <p className='text-sm text-slate'>
                  {outcomeName(run.outcome)}
                  {run.cause && `: ${causeName(run.cause)}`}. Goals done:{' '}
                  {run.goalsDone}. {run.mode === 'daily' ? 'Daily' : 'Random'},{' '}
                  {formatDate(run.finishedAt)}
                </p>
              </div>
              <p className='font-pixel flex-none pt-1 text-xs text-maroon sm:text-sm'>
                {formatScore(run.score)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

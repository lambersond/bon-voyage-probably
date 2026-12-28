import clsx from 'clsx'
import { formatDate, formatScore, outcomeName } from '@/utils/format'
import type { LeaderboardEntry } from '@/server/leaderboard'

export function LeaderboardTable({
  rows,
  username,
}: Readonly<{
  rows: LeaderboardEntry[]
  /** Whose row to mark. Guests have no name. */
  username?: string
}>) {
  return (
    <table className='mt-6 w-full text-left'>
      <thead>
        <tr className='pixel-label text-slate'>
          <th scope='col' className='py-2 pr-4'>
            No.
          </th>
          <th scope='col' className='pr-2'>
            Name
          </th>
          <th scope='col' className='pr-6 max-sm:hidden'>
            Ending
          </th>
          <th scope='col' className='pr-6 max-sm:hidden'>
            Goals
          </th>
          <th scope='col' className='pr-6 max-md:hidden'>
            Date
          </th>
          <th scope='col' className='text-right'>
            Score
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const isYou = row.username === username
          return (
            <tr
              key={row.rank}
              className={clsx(
                'border-t-4 border-dashed border-teak',
                isYou && 'bg-sun/60',
              )}
            >
              <td className='font-pixel py-3 pr-2 pl-1 text-xs'>{row.rank}</td>
              <td className='w-full max-w-0 min-w-24 pr-4 font-bold'>
                <span className='block truncate'>
                  {row.username}
                  {isYou && ' (you)'}
                </span>
                <span className='block text-sm font-normal text-slate sm:hidden'>
                  {outcomeName(row.outcome)}, goals done: {row.goalsDone}
                </span>
              </td>
              <td className='pr-6 whitespace-nowrap max-sm:hidden'>
                {outcomeName(row.outcome)}
              </td>
              <td className='pr-6 whitespace-nowrap max-sm:hidden'>
                {row.goalsDone}
              </td>
              <td className='pr-6 whitespace-nowrap max-md:hidden'>
                {formatDate(row.finishedAt)}
              </td>
              <td className='font-pixel pr-1 text-right text-xs text-maroon sm:text-sm'>
                {formatScore(row.score)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

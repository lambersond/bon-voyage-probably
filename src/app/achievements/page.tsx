import { connection } from 'next/server'
import { AchievementBadge } from '@/components/achievement-badge'
import { SitePage } from '@/components/site-page'
import { ACHIEVEMENTS } from '@/core'
import { getSession } from '@/server/auth'
import { profileService } from '@/server/profile'
import { formatDate } from '@/utils/format'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Badges' }

export default async function AchievementsPage() {
  await connection()
  const session = await getSession()
  const badges = session ? await profileService.getUnlocked(session.userId) : []
  const unlocked = new Map(badges.map(({ id, unlockedAt }) => [id, unlockedAt]))

  return (
    <SitePage
      title='Badges'
      intro={
        <p>
          You have{' '}
          <strong className='font-pixel text-sm text-maroon'>
            {unlocked.size}
          </strong>{' '}
          of {ACHIEVEMENTS.length}. Some are for surviving. Others aren&apos;t.
        </p>
      }
    >
      <ul className='grid gap-x-8 gap-y-6 sm:grid-cols-2'>
        {ACHIEVEMENTS.map(achievement => {
          const when = unlocked.get(achievement.id)
          return (
            <li key={achievement.id}>
              <AchievementBadge
                achievement={achievement}
                unlocked={when !== undefined}
                when={when && `Unlocked ${formatDate(when)}`}
              />
            </li>
          )
        })}
      </ul>
    </SitePage>
  )
}

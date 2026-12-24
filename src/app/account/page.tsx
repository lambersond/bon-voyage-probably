import { connection } from 'next/server'
import { AuthForms } from '@/components/auth-forms'
import { ProfileSummary } from '@/components/profile-summary'
import { SignOutButton } from '@/components/sign-out-button'
import { SitePage } from '@/components/site-page'
import { getSession } from '@/server/auth'
import { profileService } from '@/server/profile'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Account' }

export default async function AccountPage() {
  await connection()
  const session = await getSession()
  const profile = session && (await profileService.getProfile(session.userId))

  if (!profile || profile.isGuest) {
    const hasSailed = profile !== undefined && profile.runs > 0
    return (
      <SitePage
        title='Account'
        intro={
          hasSailed
            ? 'You are playing as a guest. Make an account, or sign in, and your voyages and badges come with you.'
            : 'An account keeps your voyages and puts you on the leaderboard. You can also just play.'
        }
      >
        <AuthForms />
        {hasSailed && (
          <div className='tear-x mt-8 pt-6'>
            <ProfileSummary profile={profile} />
          </div>
        )}
      </SitePage>
    )
  }

  return (
    <SitePage
      title={profile.username ?? 'Account'}
      intro={
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p>This is the name others see on the leaderboard.</p>
          <SignOutButton />
        </div>
      }
    >
      <ProfileSummary profile={profile} />
    </SitePage>
  )
}

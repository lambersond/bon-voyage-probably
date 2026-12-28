import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { signInProblem } from './utils'
import { AuthForms, ChooseName, DeleteAccount } from '@/components/auth-forms'
import { ProfileSummary } from '@/components/profile-summary'
import { SignOutButton } from '@/components/sign-out-button'
import { SitePage } from '@/components/site-page'
import { getSession } from '@/server/auth'
import { getSocialProviders } from '@/server/env'
import { profileService } from '@/server/profile'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Account' }

export default async function AccountPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ error?: string | string[] }> }>) {
  await connection()
  const [{ error }, session] = await Promise.all([searchParams, getSession()])
  const profile = session && (await profileService.getProfile(session.userId))

  if (!profile || profile.isGuest) {
    const hasSailed = profile !== undefined && profile.runs > 0
    return (
      <SitePage
        title='Account'
        intro={
          hasSailed
            ? "You're playing as a guest. Make an account, or sign in, and your voyages and badges come with you."
            : 'An account keeps your voyages and puts you on the leaderboard. You can also just play.'
        }
      >
        <AuthForms
          providers={getSocialProviders()}
          problem={signInProblem(error)}
        />
        {hasSailed && (
          <div className='tear-x mt-8 pt-6'>
            <ProfileSummary profile={profile} />
          </div>
        )}
      </SitePage>
    )
  }

  // Or the page would show it after signing out, as if that had gone wrong.
  if (error !== undefined) redirect('/account')
  return (
    <SitePage
      title={profile.username ?? 'Account'}
      intro={
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p>
            {profile.username
              ? 'This is the name others see on the leaderboard.'
              : "You're signed in. Choose a name, and your voyages will appear on the leaderboard. Do you already have a name here? Then this is a second account. Sign out, and sign in the way you did before."}
          </p>
          <SignOutButton />
        </div>
      }
    >
      {!profile.username && (
        <div className='mb-8'>
          <ChooseName />
        </div>
      )}
      <ProfileSummary profile={profile} />
      <div className='tear-x mt-8 pt-6'>
        <DeleteAccount userId={session.userId} />
      </div>
    </SitePage>
  )
}

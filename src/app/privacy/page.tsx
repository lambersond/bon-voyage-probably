import Link from 'next/link'
import { connection } from 'next/server'
import { SitePage } from '@/components/site-page'
import { getContactEmail } from '@/server/env'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy' }

/** Google and Discord both ask for this page. Keep it true. */
export default async function PrivacyPage() {
  await connection()
  const contact = getContactEmail()
  return (
    <SitePage
      title='Privacy'
      intro='What this game keeps about you, and how to make it forget. Last changed on 24 December 2026.'
    >
      <div className='max-w-prose space-y-6'>
        <section>
          <h2 className='heading text-sm'>As a guest</h2>
          <p className='mt-3'>
            You can play without telling us anything. When your first voyage
            begins, we give you a random number and keep it in a cookie, so that
            your voyages and badges stay yours. The cookie ends 60 days after
            your last voyage. Of each voyage we keep which ship it was, the
            score, how it ended and when.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>With an account</h2>
          <p className='mt-3'>
            We also keep your email address and the public name you choose. The
            address is only for signing in. We show it to nobody and send
            nothing to it. Of a password we keep a scrambled form that nobody
            can turn back into the password, not even us.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>With Google or Discord</h2>
          <p className='mt-3'>
            They tell us your email address, whether you have confirmed it, and
            the number of your account there. That is how we find your account
            here again, and it is all we keep. Discord also sends the rest of
            your profile, such as your name, picture and language, which we
            throw away. We keep no access to your account there.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>What others see</h2>
          <p className='mt-3'>
            The leaderboard shows your public name with your best daily voyage
            of each day, and with your best voyage of all: the score, the goals,
            how it ended and on which day. Guests are not listed.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>In your browser</h2>
          <p className='mt-3'>
            Your settings, the voyage you are on and voyages that have not
            reached us yet are kept in your browser. The only cookies are the
            ones for signing in. There are no ads, and nothing here follows you
            to other sites.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>Who else is involved</h2>
          <p className='mt-3'>
            The site runs at Vercel and its database at Prisma, so they handle
            all of this for us. Nobody else gets any of it. Like every host,
            Vercel sees the internet address of each visitor. We use it only to
            count requests, so that nobody can flood the site, and delete old
            counts each time a voyage begins. When something breaks, your
            internet or email address can also end up in the error log there,
            for 30 days at most.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>Making us forget</h2>
          <p className='mt-3'>
            At the bottom of{' '}
            <Link href='/account' className='link'>
              your account page
            </Link>{' '}
            you can delete the account. Your email address, your name, your
            voyages and your badges are gone from our database at once, and a
            little later from the copies that Prisma keeps for emergencies. As a
            guest, delete the cookies of this site, and nobody can tell whose
            voyages they were.
          </p>
        </section>
        {contact && (
          <section>
            <h2 className='heading text-sm'>Questions</h2>
            <p className='mt-3'>
              Write to{' '}
              <a href={`mailto:${contact}`} className='link'>
                {contact}
              </a>
              . If you can no longer sign in, write from the address of your
              account, and we delete it for you.
            </p>
          </section>
        )}
      </div>
    </SitePage>
  )
}

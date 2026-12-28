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
      intro='What this game keeps about you, and how to make it forget. Last changed on December 28, 2026.'
    >
      <div className='max-w-prose space-y-6'>
        <section>
          <h2 className='heading text-sm'>As a guest</h2>
          <p className='mt-3'>
            You can play without telling us anything. When your first voyage
            begins, we give you a random number and keep it in a cookie, so that
            your voyages and badges stay yours. The cookie expires 60 days after
            your last voyage. For each voyage, we keep the ship, the score, the
            goals, how it ended, and when.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>With an account</h2>
          <p className='mt-3'>
            We also keep your email address and the public name you choose. The
            address is only for signing in. We don&apos;t show it to anyone, and
            we don&apos;t send anything to it. If you have a password, we keep
            it in a scrambled form that nobody can turn back into the password,
            not even us.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>With Google or Discord</h2>
          <p className='mt-3'>
            They tell us your email address, whether you&apos;ve confirmed it,
            and the ID number of your account there. That&apos;s how we find
            your account here again, and it&apos;s all we keep. Discord also
            sends the rest of your profile, such as your name, picture and
            language, and we throw that away. We don&apos;t keep any access to
            your account there.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>What others see</h2>
          <p className='mt-3'>
            The leaderboard shows your public name with your best daily voyage
            of each day, and with your best voyage of all time: the score, the
            goals, how it ended, and on which day. Guests aren&apos;t listed.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>In your browser</h2>
          <p className='mt-3'>
            Your settings, the voyage you&apos;re on, and voyages that
            haven&apos;t reached us yet are kept in your browser. The only
            cookies are for signing in, and for remembering you as a guest.
            There are no ads, and nothing here follows you to other sites.
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>Who else is involved</h2>
          <p className='mt-3'>
            The site runs on Vercel and its database on Prisma, so they handle
            all of this for us. Nobody else gets any of it. Like every host,
            Vercel sees the internet address of each visitor. We only use it to
            count requests, so that nobody can flood the site, and we delete old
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
            </Link>
            , you can delete the account. Your email address, your name, your
            voyages and your badges are gone from our database right away, and a
            little later from the copies that Prisma keeps for emergencies. If
            you&apos;re a guest, delete this site&apos;s cookies, and nobody can
            tell whose voyages they were.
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
              . If you can&apos;t sign in anymore, write from your
              account&apos;s email address, and we&apos;ll delete the account
              for you.
            </p>
          </section>
        )}
      </div>
    </SitePage>
  )
}

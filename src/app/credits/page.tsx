import { SitePage } from '@/components/site-page'
import { COMPANY } from '@/core'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Credits' }

const TOOLS = [
  ['Phaser', 'draws the ship. MIT license'],
  ['Next.js and React', 'run the site. MIT license'],
  ['Better Auth', 'checks tickets at the gangway. MIT license'],
  [
    'Drizzle and PostgreSQL',
    'keep the passenger list. Apache License 2.0 and PostgreSQL License',
  ],
  ['Press Start 2P', 'by CodeMan38. SIL Open Font License 1.1'],
]

export default function CreditsPage() {
  return (
    <SitePage title='Credits'>
      <div className='max-w-prose space-y-6'>
        <p>
          The ships, {COMPANY}, the crew and the passengers are made up. Any
          likeness to a real cruise is a matter for you and your travel agent.
        </p>
        <p>
          All pictures, maps and words were made for this game. The pictures are
          drawn by a script, one square at a time. Only the logos on the sign-in
          buttons aren&apos;t ours. They belong to Google and Discord.
        </p>
        <section>
          <h2 className='heading text-sm'>Built with</h2>
          <ul className='mt-3 space-y-2'>
            {TOOLS.map(([name, what]) => (
              <li key={name}>
                <strong>{name}</strong> {what}
              </li>
            ))}
          </ul>
          <p className='mt-3'>
            <a href='/licenses.txt' className='link'>
              The licenses in full
            </a>
          </p>
        </section>
        <section>
          <h2 className='heading text-sm'>On a serious note</h2>
          <p className='mt-3'>
            Soap and water really do work against norovirus. Hand sanitizer
            mostly doesn&apos;t. Real muster drills are worth attending.
          </p>
        </section>
      </div>
    </SitePage>
  )
}

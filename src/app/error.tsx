'use client'

import { SitePage } from '@/components/site-page'

export default function ErrorPage({ retry }: Readonly<{ retry: () => void }>) {
  return (
    <SitePage title='Something came loose'>
      <p>
        This page didn&apos;t load. It may be the database, or it may be the
        ship. You can still play. Scores are kept on your device until they can
        be sent.
      </p>
      <button
        type='button'
        onClick={() => retry()}
        className='btn btn-coral mt-5'
      >
        Try again
      </button>
    </SitePage>
  )
}

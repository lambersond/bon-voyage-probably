import Link from 'next/link'
import { SitePage } from '@/components/site-page'

export default function NotFound() {
  return (
    <SitePage title="There's no such deck">
      <p>
        The elevator doesn&apos;t stop here. That button is painted on, so the
        ship looks bigger.
      </p>
      <Link href='/' className='btn btn-coral mt-5'>
        Back to the gangway
      </Link>
    </SitePage>
  )
}

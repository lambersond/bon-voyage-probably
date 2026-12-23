import Link from 'next/link'
import { SitePage } from '@/components/site-page'

export default function NotFound() {
  return (
    <SitePage title='There is no such deck'>
      <p>
        The elevator does not stop here. The button was painted on to calm
        people.
      </p>
      <Link href='/' className='btn btn-coral mt-5'>
        Back to the gangway
      </Link>
    </SitePage>
  )
}

import Image from 'next/image'
import Link from 'next/link'
import { PROVIDER_BUTTONS } from './constants'
import { ProblemNote } from './problem-note'
import { useAuthRequest } from './use-auth-request'
import { authClient } from '@/lib/auth-client'
import type { SocialProvider } from '@/types/account'

/** One button for each company that can sign a player in. */
export function SocialButtons({
  providers,
}: Readonly<{ providers: SocialProvider[] }>) {
  const { busy, error, send } = useAuthRequest()

  // The answer holds the address of the provider, and the client goes there.
  const signIn = (provider: SocialProvider) =>
    send(authClient.signIn.social({ provider }))

  return (
    <div>
      <div className='grid max-w-xs gap-2'>
        {providers.map(provider => {
          const { name, logo, width, className } = PROVIDER_BUTTONS[provider]
          return (
            <button
              key={provider}
              type='button'
              disabled={busy}
              onClick={() => void signIn(provider)}
              className={`btn-brand ${className}`}
            >
              <Image src={logo} alt='' width={width} height={20} unoptimized />
              Continue with {name}
            </button>
          )
        })}
      </div>
      <p className='mt-2 text-sm text-slate'>
        We keep your email address, but we never show it to anyone. You choose
        the name that others see.{' '}
        <Link href='/privacy' className='link'>
          More about privacy
        </Link>
      </p>
      {error && <ProblemNote text={error} />}
    </div>
  )
}

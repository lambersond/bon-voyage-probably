import type { ProviderButton } from './types'
import type { SocialProvider } from '@/types/account'

/**
 * Discord's logo is its official file. Google's is cut out of the middle of its
 * official button picture (light, without text, 4x), and otherwise unchanged.
 */
export const PROVIDER_BUTTONS: Record<SocialProvider, ProviderButton> = {
  google: {
    name: 'Google',
    logo: '/brands/google.png',
    width: 20,
    className: 'btn-google',
  },
  discord: {
    name: 'Discord',
    logo: '/brands/discord.svg',
    width: 26,
    className: 'btn-discord',
  },
}

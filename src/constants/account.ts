import type { SocialProvider } from '@/types/account'

/** Shared by the sign-up form and the server. */
export const PASSWORD_MIN = 8

/** Each works once its settings are filled in, see env.ts. */
export const SOCIAL_PROVIDERS: SocialProvider[] = ['google', 'discord']

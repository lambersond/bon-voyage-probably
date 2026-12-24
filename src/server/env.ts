import { SOCIAL_PROVIDERS } from '@/constants/account'
import type { SocialProvider } from '@/types/account'

const DEV_SECRET = 'local-development-only-not-a-secret-0123456789'

export const isProduction = () => process.env.NODE_ENV === 'production'

const isLocalUrl = (url: string) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)

const list = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)

export function getSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET
  if (secret && secret !== DEV_SECRET) {
    if (isProduction() && secret.length < 32) {
      throw new Error('BETTER_AUTH_SECRET must be at least 32 characters.')
    }
    return secret
  }
  if (isProduction()) {
    throw new Error(
      'BETTER_AUTH_SECRET is required in production. ' +
        'Make one with: openssl rand -base64 32',
    )
  }
  return DEV_SECRET
}

/** The site's own origin, such as https://example.com, without a path. */
export function getBaseUrl(): string {
  const url = process.env.BETTER_AUTH_URL
  if (url) {
    if (!URL.canParse(url) || !/^https?:/.test(url)) {
      throw new Error(
        'BETTER_AUTH_URL must be a full address such as https://example.com.',
      )
    }
    const { origin, protocol } = new URL(url)
    if (isProduction() && protocol !== 'https:' && !isLocalUrl(origin)) {
      throw new Error('BETTER_AUTH_URL must use https in production.')
    }
    return origin
  }
  if (isProduction()) {
    throw new Error('BETTER_AUTH_URL is required in production.')
  }
  return `http://localhost:${process.env.PORT || 3000}`
}

/** Origins allowed to send us POST requests. Exact matches only. */
export function getTrustedOrigins(): string[] {
  const base = getBaseUrl()
  const origins = [base, ...list(process.env.TRUSTED_ORIGINS)]
  if (!isProduction() && isLocalUrl(base)) {
    const port = new URL(base).port
    const suffix = port ? `:${port}` : ''
    origins.push(`http://localhost${suffix}`, `http://127.0.0.1${suffix}`)
  }
  return [...new Set(origins)]
}

/** Lets browser tests make many accounts. Ignored unless the site is local. */
export const rateLimitsDisabled = () =>
  process.env.DISABLE_RATE_LIMITS === '1' && isLocalUrl(getBaseUrl())

/** The ID and secret from the provider, such as GOOGLE_CLIENT_ID. */
export function getCredentials(provider: SocialProvider) {
  const read = (name: string) =>
    process.env[`${provider.toUpperCase()}_CLIENT_${name}`]?.trim()
  const clientId = read('ID')
  const clientSecret = read('SECRET')
  return clientId && clientSecret ? { clientId, clientSecret } : undefined
}

/** The providers with both settings filled in. The rest are off. */
export const getSocialProviders = (): SocialProvider[] =>
  SOCIAL_PROVIDERS.filter(provider => getCredentials(provider))

/** Shown on the privacy page, for anyone to write to. */
export const getContactEmail = () =>
  process.env.CONTACT_EMAIL?.trim() || undefined

export const getIpHeaders = () => list(process.env.AUTH_IP_HEADERS)
export const getTrustedProxies = () => list(process.env.AUTH_TRUSTED_PROXIES)

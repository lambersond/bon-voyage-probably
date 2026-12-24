/** @jest-environment node */
import {
  getBaseUrl,
  getContactEmail,
  getCredentials,
  getSecret,
  getSocialProviders,
  getTrustedOrigins,
  rateLimitsDisabled,
} from './env'
import { setEnv, setProductionEnv } from '@/test-utils/server/env'

afterEach(() => {
  jest.restoreAllMocks()
})

describe('settings', () => {
  it('has safe local defaults', () => {
    setEnv({ BETTER_AUTH_SECRET: undefined })
    setEnv({ BETTER_AUTH_URL: undefined })
    setEnv({ PORT: '4100' })
    expect(getSecret().length).toBeGreaterThan(31)
    expect(getBaseUrl()).toBe('http://localhost:4100')
    expect(getTrustedOrigins()).toEqual([
      'http://localhost:4100',
      'http://127.0.0.1:4100',
    ])
  })

  it('refuses those defaults in production', () => {
    const local = getSecret()
    setProductionEnv()
    expect(getSecret).toThrow('BETTER_AUTH_SECRET is required')
    setEnv({ BETTER_AUTH_SECRET: local })
    expect(getSecret).toThrow('BETTER_AUTH_SECRET is required')
    setEnv({ BETTER_AUTH_SECRET: 'short' })
    expect(getSecret).toThrow('at least 32')
    expect(getBaseUrl).toThrow('BETTER_AUTH_URL is required')
    setEnv({ BETTER_AUTH_URL: 'http://cruise.example' })
    expect(getBaseUrl).toThrow('https')
    setEnv({ BETTER_AUTH_URL: 'https://cruise.example/' })
    expect(getTrustedOrigins()).toEqual(['https://cruise.example'])
  })

  it.each(['cruise.example', 'localhost:3000', 'https://', 'ftp://a.example'])(
    'says what is wrong with the address %s',
    url => {
      setEnv({ BETTER_AUTH_URL: url })
      expect(getBaseUrl).toThrow('BETTER_AUTH_URL must be a full address')
    },
  )

  it('turns Google and Discord on when both of their settings are there', () => {
    expect(getSocialProviders()).toEqual([])
    setEnv({ GOOGLE_CLIENT_ID: 'id', DISCORD_CLIENT_ID: ' id\n' })
    setEnv({ GOOGLE_CLIENT_SECRET: ' ', DISCORD_CLIENT_SECRET: 'secret ' })
    expect(getSocialProviders()).toEqual(['discord'])
    expect(getCredentials('google')).toBeUndefined()
    // A line break is easily copied along.
    expect(getCredentials('discord')).toEqual({
      clientId: 'id',
      clientSecret: 'secret',
    })
  })

  it('names a contact only when there is one', () => {
    expect(getContactEmail()).toBeUndefined()
    setEnv({ CONTACT_EMAIL: ' ' })
    expect(getContactEmail()).toBeUndefined()
    setEnv({ CONTACT_EMAIL: ' purser@cruise.example' })
    expect(getContactEmail()).toBe('purser@cruise.example')
  })

  it('keeps rate limits on for real sites', () => {
    setEnv({ DISABLE_RATE_LIMITS: '1' })
    setEnv({ BETTER_AUTH_URL: 'https://cruise.example' })
    expect(rateLimitsDisabled()).toBe(false)
    setEnv({ BETTER_AUTH_URL: 'http://localhost:3000' })
    expect(rateLimitsDisabled()).toBe(true)
  })
})

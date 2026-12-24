/** @jest-environment node */
import { closeDb, getDb } from '.'
import { setEnv, setProductionEnv } from '@/test-utils/server/env'
import type { Sql } from 'postgres'

afterEach(async () => {
  jest.restoreAllMocks()
  await closeDb()
})

/** The server that the site would talk to. Opening does not connect yet. */
async function hostOf() {
  const { $client } = (await getDb()) as unknown as { $client: Sql }
  await closeDb()
  return $client.options.host
}

describe('the database', () => {
  it('refuses the embedded database in production unless allowed', async () => {
    setProductionEnv()
    setEnv({ PGLITE_DIR: 'memory://' })
    await expect(getDb()).rejects.toThrow('DATABASE_URL is required')
    setEnv({ ALLOW_PGLITE_IN_PRODUCTION: '1' })
    const db = await getDb()
    expect(await getDb()).toBe(db)
  })

  it('goes through the pooler if the host has one', async () => {
    setEnv({
      DATABASE_URL: 'postgres://direct.test/ship',
      DATABASE_URL_POOLED: undefined,
    })
    expect(await hostOf()).toEqual(['direct.test'])
    setEnv({ DATABASE_URL_POOLED: 'postgres://pooled.test/ship' })
    expect(await hostOf()).toEqual(['pooled.test'])
  })

  it('stays on this machine while DATABASE_URL is empty', async () => {
    setEnv({
      DATABASE_URL: '',
      DATABASE_URL_POOLED: 'postgres://pooled.test/ship',
      PGLITE_DIR: 'memory://',
    })
    const { $client } = (await getDb()) as unknown as { $client: object }
    expect($client).toHaveProperty('dataDir', 'memory://')
  })

  it('does not open a database during a build', async () => {
    setEnv({ NEXT_PHASE: 'phase-production-build' })
    await expect(getDb()).rejects.toThrow('next build')
  })
})

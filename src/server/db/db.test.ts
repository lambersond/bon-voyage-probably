/** @jest-environment node */
import { closeDb, getDb } from '.'
import { setEnv, setProductionEnv } from '@/test-utils/server/env'

afterEach(async () => {
  jest.restoreAllMocks()
  await closeDb()
})

describe('the database', () => {
  it('refuses the embedded database in production unless allowed', async () => {
    setProductionEnv()
    setEnv({ PGLITE_DIR: 'memory://' })
    await expect(getDb()).rejects.toThrow('DATABASE_URL is required')
    setEnv({ ALLOW_PGLITE_IN_PRODUCTION: '1' })
    const db = await getDb()
    expect(await getDb()).toBe(db)
  })

  it('does not open a database during a build', async () => {
    setEnv({ NEXT_PHASE: 'phase-production-build' })
    await expect(getDb()).rejects.toThrow('next build')
  })
})

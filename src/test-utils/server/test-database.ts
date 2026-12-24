import { randomUUID } from 'node:crypto'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'
import { ORIGIN } from './constants'
import { closeDb, getDb, MIGRATIONS_DIR } from '@/server/db'

/**
 * Opens an empty database. In memory by default, or a new database on the
 * server at TEST_DATABASE_URL. Returns a function that removes it.
 */
async function openTestDatabase(): Promise<() => Promise<void>> {
  process.env.BETTER_AUTH_URL = ORIGIN
  delete process.env.DATABASE_URL_POOLED
  const server = process.env.TEST_DATABASE_URL
  if (!server) {
    delete process.env.DATABASE_URL
    process.env.PGLITE_DIR = 'memory://'
    await getDb()
    return closeDb
  }
  const name = `test_${randomUUID().replaceAll('-', '')}`
  const admin = postgres(server, { max: 1 })
  await admin.unsafe(`create database ${name}`)
  const url = new URL(server)
  url.pathname = `/${name}`
  process.env.DATABASE_URL = url.href
  const client = postgres(url.href, { max: 1, onnotice: () => {} })
  await migrate(drizzle(client), { migrationsFolder: MIGRATIONS_DIR })
  await client.end()
  return async () => {
    await closeDb()
    await admin.unsafe(`drop database ${name}`)
    await admin.end()
  }
}

/** Gives a test file its own database, removed when the file is done. */
export function useTestDatabase() {
  // Password hashing and a real database are slow on a busy machine.
  jest.setTimeout(30_000)
  let remove: (() => Promise<void>) | undefined
  beforeAll(async () => {
    remove = await openTestDatabase()
  })
  afterAll(() => remove?.())
}

import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { isProduction } from '../env'
import * as schema from './schema'
import type { Connection, Db } from './types'

export const MIGRATIONS_DIR = path.join(process.cwd(), 'drizzle')

async function openPostgres(url: string): Promise<Connection> {
  const { default: postgres } = await import('postgres')
  const { drizzle } = await import('drizzle-orm/postgres-js')
  const client = postgres(url, {
    max: Number(process.env.DATABASE_POOL_SIZE) || 5,
    // eslint-disable-next-line camelcase -- Postgres.js names this option
    idle_timeout: 20,
    // eslint-disable-next-line camelcase -- Postgres.js names this option
    connect_timeout: 10,
    // Hosted poolers in transaction mode do not support prepared statements.
    prepare: false,
  })
  return {
    db: drizzle(client, { schema }) as unknown as Db,
    close: () => client.end({ timeout: 5 }),
  }
}

async function openPglite(): Promise<Connection> {
  if (isProduction() && process.env.ALLOW_PGLITE_IN_PRODUCTION !== '1') {
    throw new Error(
      'DATABASE_URL is required in production. The embedded database keeps ' +
        'its files on this machine, and most hosts delete them. Set ' +
        'ALLOW_PGLITE_IN_PRODUCTION=1 only if you know the disk is kept.',
    )
  }
  const { PGlite } = await import('@electric-sql/pglite')
  const { drizzle } = await import('drizzle-orm/pglite')
  const { migrate } = await import('drizzle-orm/pglite/migrator')
  const dir = process.env.PGLITE_DIR || path.join('.data', 'pglite')
  if (!dir.includes('://')) await mkdir(dir, { recursive: true })
  const client = await PGlite.create(dir)
  const db = drizzle(client, { schema })
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR })
  return { db: db as unknown as Db, close: () => client.close() }
}

function open(): Promise<Connection> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    throw new Error(
      'A page tried to read the database during next build. ' +
        'Add "await connection()" from next/server before the query.',
    )
  }
  // Every serverless instance keeps connections of its own, so a pooler comes
  // first where the host has one.
  const { DATABASE_URL, DATABASE_URL_POOLED } = process.env
  return DATABASE_URL
    ? openPostgres(DATABASE_URL_POOLED || DATABASE_URL)
    : openPglite()
}

// Next.js loads this module once per route bundle and again on hot reload, but
// PGlite files must only be opened once per process.
const shared = globalThis as typeof globalThis & {
  __cruiseDb?: Promise<Connection>
}

export async function getDb(): Promise<Db> {
  if (!shared.__cruiseDb) {
    const opening = open()
    shared.__cruiseDb = opening
    opening.catch(() => {
      if (shared.__cruiseDb === opening) shared.__cruiseDb = undefined
    })
  }
  const { db } = await shared.__cruiseDb
  return db
}

export async function closeDb(): Promise<void> {
  const opened = shared.__cruiseDb
  shared.__cruiseDb = undefined
  const connection = await opened
  await connection?.close()
}

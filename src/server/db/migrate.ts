/** Applies the migrations in drizzle/ to the database at DATABASE_URL. */
import { existsSync } from 'node:fs'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

async function main() {
  for (const file of ['.env.local', '.env']) {
    if (existsSync(file)) process.loadEnvFile(file)
  }
  // Some hosts need a direct, unpooled connection for schema changes.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (!url) {
    console.warn(
      'DATABASE_URL is not set, so no tables were changed. The embedded ' +
        'database migrates itself, but a site in production needs this setting.',
    )
    return
  }
  const client = postgres(url, { max: 1, onnotice: () => {} })
  try {
    await migrate(drizzle(client), { migrationsFolder: 'drizzle' })
    console.warn('Migrations applied.')
  } finally {
    await client.end()
  }
}

// eslint-disable-next-line unicorn/prefer-top-level-await -- tsx runs this as CommonJS
main().catch(error => {
  console.error(error)
  process.exitCode = 1
})

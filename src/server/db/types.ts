import type * as schema from './schema'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>
/** An open transaction. It fits wherever a Db is asked for. */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]

export interface Connection {
  db: Db
  close: () => Promise<void>
}

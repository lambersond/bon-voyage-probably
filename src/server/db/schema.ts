import { sql } from 'drizzle-orm'
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import type { Outcome, RunResult } from '@/core/types'
import type { RunMode } from '@/types/api'

const time = (name: string) => timestamp(name, { withTimezone: true })

/*
 * Better Auth. Property names must match its field names.
 */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: time('created_at').notNull().defaultNow(),
  updatedAt: time('updated_at').notNull().defaultNow(),
  /** Lowercase, unique. */
  username: text('username').unique(),
  /** The same name with the capitals the player typed. Shown in public. */
  displayUsername: text('display_username'),
  isAnonymous: boolean('is_anonymous').default(false),
})

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: time('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: time('created_at').notNull().defaultNow(),
    updatedAt: time('updated_at').notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  t => [index('session_user_id_idx').on(t.userId)],
)

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: time('access_token_expires_at'),
    refreshTokenExpiresAt: time('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: time('created_at').notNull().defaultNow(),
    updatedAt: time('updated_at').notNull().defaultNow(),
  },
  t => [
    index('account_user_id_idx').on(t.userId),
    // Twice the same login, and Better Auth would let neither in again.
    uniqueIndex('account_login_idx').on(t.providerId, t.accountId),
  ],
)

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: time('expires_at').notNull(),
    createdAt: time('created_at').notNull().defaultNow(),
    updatedAt: time('updated_at').notNull().defaultNow(),
  },
  t => [index('verification_identifier_idx').on(t.identifier)],
)

export const rateLimit = pgTable('rate_limit', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  count: integer('count').notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
})

/*
 * The game
 */

export const run = pgTable(
  'run',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    mode: text('mode').$type<RunMode>().notNull(),
    seed: text('seed').notNull(),
    /** UTC date of the daily voyage. Null for free runs. */
    dailyDate: date('daily_date', { mode: 'string' }),
    rulesVersion: integer('rules_version').notNull(),
    status: text('status')
      .$type<'open' | 'finished' | 'expired'>()
      .notNull()
      .default('open'),
    /** How many logs were sent for this run. Limits replay work. */
    attempts: integer('attempts').notNull().default(0),
    outcome: text('outcome').$type<Outcome>(),
    score: integer('score'),
    goalsDone: integer('goals_done'),
    result: jsonb('result').$type<RunResult>(),
    startedAt: time('started_at').notNull().defaultNow(),
    finishedAt: time('finished_at'),
  },
  t => [
    index('run_user_started_idx').on(t.userId, t.startedAt),
    index('run_daily_score_idx')
      .on(t.dailyDate, t.score.desc())
      .where(sql`${t.status} = 'finished'`),
    // In the order of the leaderboard query, which takes the best per player.
    index('run_user_best_idx')
      .on(t.userId, t.score.desc().nullsFirst(), t.finishedAt, t.id)
      .where(sql`${t.status} = 'finished'`),
    check('run_mode_check', sql`${t.mode} in ('daily', 'free')`),
    check(
      'run_daily_check',
      sql`(${t.mode} = 'daily') = (${t.dailyDate} is not null)`,
    ),
    check(
      'run_status_check',
      sql`${t.status} in ('open', 'finished', 'expired')`,
    ),
    check(
      'run_finished_check',
      sql`${t.status} <> 'finished' or (${t.outcome} is not null and ${t.score} is not null and ${t.goalsDone} is not null and ${t.result} is not null and ${t.finishedAt} is not null)`,
    ),
  ],
)

export const achievementUnlock = pgTable(
  'achievement_unlock',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    achievementId: text('achievement_id').notNull(),
    runId: uuid('run_id').references(() => run.id, { onDelete: 'set null' }),
    unlockedAt: time('unlocked_at').notNull().defaultNow(),
  },
  t => [
    primaryKey({ columns: [t.userId, t.achievementId] }),
    index('achievement_unlock_run_id_idx').on(t.runId),
  ],
)

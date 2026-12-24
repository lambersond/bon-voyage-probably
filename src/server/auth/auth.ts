import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { anonymous, username } from 'better-auth/plugins'
import { getDb } from '../db'
import * as schema from '../db/schema'
import {
  getBaseUrl,
  getIpHeaders,
  getSecret,
  getTrustedOrigins,
  getTrustedProxies,
  rateLimitsDisabled,
} from '../env'
import { moveGuestData } from './link-guest'
import { PASSWORD_MIN } from '@/constants/account'
import { usernameProblem, USERNAME_MAX, USERNAME_MIN } from '@/utils/username'
import type { Db } from '../db/types'

const DAY = 60 * 60 * 24
/** Longer than the name of any real browser. */
const USER_AGENT_MAX = 300

function createAuth(db: Db) {
  const ipHeaders = getIpHeaders()
  const trustedProxies = getTrustedProxies()

  return betterAuth({
    appName: 'Bon Voyage, Probably',
    baseURL: getBaseUrl(),
    secret: getSecret(),
    trustedOrigins: getTrustedOrigins(),
    telemetry: { enabled: false },
    database: drizzleAdapter(db, { provider: 'pg', schema, transaction: true }),
    // Email verification and password reset wait for an email provider.
    emailAndPassword: { enabled: true, minPasswordLength: PASSWORD_MIN },
    // A guest who stays away longer than this loses their runs.
    session: { expiresIn: 60 * DAY, updateAge: DAY },
    databaseHooks: {
      session: {
        create: {
          // A visitor can send many kilobytes here with every sign-in.
          before: async ({ userAgent }) => ({
            data: { userAgent: userAgent?.slice(0, USER_AGENT_MAX) },
          }),
        },
      },
    },
    rateLimit: {
      enabled: !rateLimitsDisabled(),
      storage: 'database',
      window: 60,
      max: 60,
      customRules: {
        '/get-session': false,
        // Counted in guest-limit.ts.
        '/sign-in/anonymous': false,
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-in/username': { window: 60, max: 10 },
        '/sign-up/email': { window: 600, max: 10 },
      },
    },
    advanced: {
      // The defaults, except that Better Auth turns these checks off in tests.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      ipAddress: {
        ...(ipHeaders.length > 0 && { ipAddressHeaders: ipHeaders }),
        ...(trustedProxies.length > 0 && { trustedProxies }),
      },
    },
    hooks: {
      before: createAuthMiddleware(async ctx => {
        if (ctx.path !== '/sign-up/email') return
        const name: unknown = ctx.body?.username
        if (typeof name !== 'string' || !name) {
          throw new APIError('BAD_REQUEST', {
            code: 'USERNAME_REQUIRED',
            message: 'Choose a username.',
          })
        }
        // The username is the only name an account has. Nobody can show one
        // name and sign in with another. Later hooks read this same object.
        ctx.body.name = name
        ctx.body.displayUsername = name
        delete ctx.body.image
      }),
    },
    plugins: [
      username({
        minUsernameLength: USERNAME_MIN,
        maxUsernameLength: USERNAME_MAX,
        usernameValidator: name => usernameProblem(name) === undefined,
      }),
      anonymous({
        generateName: () => 'Guest',
        // Better Auth waits for onLinkAccount and only then deletes the guest,
        // in a separate step. We delete the guest ourselves so that both
        // happen in one transaction.
        disableDeleteAnonymousUser: true,
        onLinkAccount: async ({ anonymousUser, newUser }) => {
          const target = newUser.user as { id: string; isAnonymous?: boolean }
          if (target.isAnonymous) return
          await moveGuestData(db, anonymousUser.user.id, target.id)
        },
      }),
      nextCookies(),
    ],
  })
}

let cached: { db: Db; auth: ReturnType<typeof createAuth> } | undefined

export async function getAuth() {
  const db = await getDb()
  if (cached?.db !== db) cached = { db, auth: createAuth(db) }
  return cached.auth
}

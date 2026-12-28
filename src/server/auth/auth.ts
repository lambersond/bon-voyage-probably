import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { anonymous, username } from 'better-auth/plugins'
import { getDb } from '../db'
import * as schema from '../db/schema'
import {
  getBaseUrl,
  getCredentials,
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

const MINUTE = 60
const DAY = 60 * 60 * 24

/** Where players land after a visit to Google or Discord. */
const ACCOUNT_PAGE = '/account'

/**
 * Leaves out the real name and the photo, which nobody here should see. The
 * player chooses a public name afterwards.
 */
const mapProfileToUser = () => ({ name: 'Passenger', image: undefined })

const refuse = (code: string, message: string) =>
  new APIError('BAD_REQUEST', { code, message })

/**
 * Leaves nothing but these fields in a request. Whatever runs later reads the
 * same object, so it has to be changed in place.
 */
function keepOnly(
  body: Record<string, unknown>,
  fields: Record<string, unknown>,
) {
  for (const name of Object.keys(body)) delete body[name]
  Object.assign(body, fields)
}

function createAuth(db: Db) {
  const ipHeaders = getIpHeaders()
  const trustedProxies = getTrustedProxies()
  const google = getCredentials('google')
  const discord = getCredentials('discord')

  return betterAuth({
    appName: 'Bon Voyage, Probably',
    baseURL: getBaseUrl(),
    secret: getSecret(),
    trustedOrigins: getTrustedOrigins(),
    telemetry: { enabled: false },
    database: drizzleAdapter(db, { provider: 'pg', schema, transaction: true }),
    // Email verification and password reset wait for an email provider.
    emailAndPassword: { enabled: true, minPasswordLength: PASSWORD_MIN },
    socialProviders: {
      google: google && {
        ...google,
        disableDefaultScope: true,
        scope: ['openid', 'email'],
        prompt: 'select_account',
        mapProfileToUser,
      },
      discord: discord && {
        ...discord,
        // Without this it signs the same player in again and never asks who.
        prompt: 'consent',
        mapProfileToUser,
      },
    },
    user: { deleteUser: { enabled: true } },
    // Or the next visit would store the keys that the hook below leaves out.
    account: { updateAccountOnSignIn: false },
    onAPIError: { errorURL: `${getBaseUrl()}${ACCOUNT_PAGE}` },
    // A guest who stays away longer than this loses their runs.
    session: { expiresIn: 60 * DAY, updateAge: DAY },
    databaseHooks: {
      session: {
        create: {
          // Nothing here needs them, so we do not keep them.
          before: async () => ({
            data: { ipAddress: undefined, userAgent: undefined },
          }),
        },
      },
      account: {
        create: {
          // They would let us act for the player at Google or Discord. We only
          // need to know who is there.
          before: async () => ({
            data: {
              accessToken: undefined,
              refreshToken: undefined,
              idToken: undefined,
              accessTokenExpiresAt: undefined,
              refreshTokenExpiresAt: undefined,
              scope: undefined,
            },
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
        '/delete-user': { window: 60, max: 10 },
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-in/social': { window: 60, max: 10 },
        '/sign-in/username': { window: 60, max: 10 },
        '/sign-up/email': { window: 600, max: 10 },
      },
    },
    advanced: {
      // The defaults, except that Better Auth turns these checks off in tests.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      // As long as an answer from Google or Discord is accepted. The default
      // is half of that, which is short for someone looking for a password.
      cookies: { state: { attributes: { maxAge: 10 * MINUTE } } },
      ipAddress: {
        ...(ipHeaders.length > 0 && { ipAddressHeaders: ipHeaders }),
        ...(trustedProxies.length > 0 && { trustedProxies }),
      },
    },
    hooks: {
      before: createAuthMiddleware(async ctx => {
        const { provider, username: name, email, password } = ctx.body ?? {}
        if (ctx.path === '/sign-in/social' && provider) {
          // The other fields could ask for more than an address, or fill the
          // database.
          keepOnly(ctx.body, {
            provider,
            callbackURL: ACCOUNT_PAGE,
            errorCallbackURL: ACCOUNT_PAGE,
          })
        }

        const isUpdate = ctx.path === '/update-user'
        if (!isUpdate && ctx.path !== '/sign-up/email') return
        if (typeof name !== 'string' || !name) {
          throw refuse('USERNAME_REQUIRED', 'Choose a public name.')
        }
        // The username is the only name an account has. Nobody can show one
        // name and sign in with another.
        const names = { username: name, name, displayUsername: name }
        if (!isUpdate) return keepOnly(ctx.body, { ...names, email, password })

        // Accounts from Google or Discord begin without a name. Nothing else
        // about an account can be changed.
        const session = await getSessionFromCtx(ctx)
        if (session?.user.isAnonymous) {
          throw refuse('GUESTS_HAVE_NO_NAME', 'Make an account first.')
        }
        if (session?.user.username) {
          throw refuse('USERNAME_IS_IMMUTABLE', "A name can't be changed.")
        }
        keepOnly(ctx.body, names)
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

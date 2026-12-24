import type { SocialProvider } from '@/types/account'

const encode = (value: unknown) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

const decode = (text: string): unknown =>
  JSON.parse(Buffer.from(text, 'base64url').toString())

/** What each of them tells about someone, apart from the address. */
const PEOPLE: Record<SocialProvider, [string, unknown][]> = {
  google: [
    ['email_verified', true],
    ['name', 'Real Name'],
    ['picture', 'https://google.example/photo.png'],
  ],
  discord: [
    ['verified', true],
    ['username', 'realname'],
    ['global_name', 'Real Name'],
    ['discriminator', '0'],
    ['avatar', 'photo'],
  ],
}

/**
 * The code that Google or Discord sends back with a player. A real one means
 * nothing to us. This one holds all that they would tell about the player.
 */
export const codeFor = (
  provider: SocialProvider,
  email: string,
  changes: Record<string, unknown> = {},
) =>
  encode({
    ...Object.fromEntries(PEOPLE[provider]),
    [provider === 'google' ? 'sub' : 'id']: `number of ${email}`,
    email,
    ...changes,
  })

/** Stands in for fetch, and answers as Google and Discord do. */
export async function answerAsProvider(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const url = decodeURIComponent(String(input))
  if (url === 'https://discord.com/api/users/@me') {
    const token = new Headers(init?.headers).get('authorization')!
    return Response.json(decode(token.replace('Bearer ', '')))
  }
  const code = new URLSearchParams(String(init?.body)).get('code')
  const tokens = [
    ['access_token', code],
    ['refresh_token', 'refresh'],
    ['token_type', 'Bearer'],
    ['expires_in', 3600],
    ['scope', 'openid email'],
  ]
  if (url === 'https://oauth2.googleapis.com/token') {
    tokens.push(['id_token', `${encode({ alg: 'none' })}.${code}.`])
  } else if (url !== 'https://discord.com/api/oauth2/token') {
    throw new Error(`Nobody answers at ${url}`)
  }
  return Response.json(Object.fromEntries(tokens))
}

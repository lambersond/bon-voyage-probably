import { spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import {
  existsSync,
  mkdtempSync,
  openSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { BASE_URL, PORT } from './constants'
import type { Server } from './types'

const NEXT = path.join('node_modules', 'next', 'dist', 'bin', 'next')
const HOOK = { NEXT_PUBLIC_E2E: '1', NEXT_TELEMETRY_DISABLED: '1' }
/** Google and Discord, played by us. */
const PRETEND = ['--import', './e2e/providers.mjs']

/** Marks a build that has the test hook in it. */
const MARK = path.join('.next', 'e2e')

export const hasTestBuild = () => existsSync(MARK)
/** So that a build with the test hook in it is never put online by mistake. */
export const removeBuild = () =>
  rmSync('.next', { recursive: true, force: true })

export function build() {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [NEXT, 'build'],
    { env: { ...process.env, ...HOOK }, encoding: 'utf8' },
  )
  if (status !== 0) throw new Error(`next build failed\n${stdout}\n${stderr}`)
  writeFileSync(MARK, '')
}

const answers = () =>
  fetch(BASE_URL, { signal: AbortSignal.timeout(60_000) }).then(
    response => response.ok,
    () => false,
  )

/** Serves the site with an empty database in a new temporary folder. */
export async function serve(command: 'start' | 'dev'): Promise<Server> {
  if (await answers()) throw new Error(`Port ${PORT} is already in use.`)
  const folder = mkdtempSync(path.join(tmpdir(), 'bvp-e2e-'))
  const logFile = path.join(folder, 'server.log')
  const log = openSync(logFile, 'w')
  const args = [...PRETEND, NEXT, command, '-p', `${PORT}`]
  const child = spawn(process.execPath, args, {
    env: {
      ...process.env,
      ...HOOK,
      NODE_ENV: command === 'start' ? 'production' : 'development',
      DATABASE_URL: '',
      DATABASE_URL_POOLED: '',
      PGLITE_DIR: path.join(folder, 'pglite'),
      ALLOW_PGLITE_IN_PRODUCTION: '1',
      BETTER_AUTH_URL: BASE_URL,
      BETTER_AUTH_SECRET: randomBytes(32).toString('base64'),
      GOOGLE_CLIENT_ID: 'google',
      GOOGLE_CLIENT_SECRET: 'secret',
      DISCORD_CLIENT_ID: 'discord',
      DISCORD_CLIENT_SECRET: 'secret',
      TRUSTED_ORIGINS: '',
      DISABLE_RATE_LIMITS: '1',
    },
    stdio: ['ignore', log, log],
  })
  // Never outlive this script, however it ends.
  const kill = () => void child.kill()
  process.once('exit', kill)
  const exited = new Promise<void>(resolve => {
    child.once('exit', () => resolve())
  })
  const stop = async () => {
    process.off('exit', kill)
    child.kill()
    await exited
    rmSync(folder, { recursive: true, force: true })
  }

  const giveUpAt = Date.now() + 60_000
  while (!(await answers())) {
    if (child.exitCode !== null || Date.now() > giveUpAt) {
      child.kill()
      throw new Error(`next ${command} did not start. See ${logFile}`)
    }
    await sleep(200)
  }
  // Creates the database now, so that the first voyage need not wait for it.
  await fetch(`${BASE_URL}/leaderboard`)
  return { stop }
}

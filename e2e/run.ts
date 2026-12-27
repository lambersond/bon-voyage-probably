/*
 * Plays the real site in a real browser. Run: npm run e2e
 *
 *   npm run e2e -- voyage phone   only these parts
 *   npm run e2e -- --keep         keep the test build, and use it if it exists
 *
 * Needs port 4402 and a Playwright that is installed on the machine:
 * npm install -g playwright && npx playwright install chromium
 */
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { launch, visit } from './browser'
import { betaTest } from './scenarios/beta-test'
import { cheating } from './scenarios/cheating'
import { decks } from './scenarios/decks'
import { dev } from './scenarios/dev'
import { errand } from './scenarios/errand'
import { favors } from './scenarios/favors'
import { impatient } from './scenarios/impatient'
import { leisure } from './scenarios/leisure'
import { offline } from './scenarios/offline'
import { outbreak } from './scenarios/outbreak'
import { phone } from './scenarios/phone'
import { pictures } from './scenarios/pictures'
import { pocket } from './scenarios/pocket'
import { resuming } from './scenarios/resume'
import { signIn } from './scenarios/sign-in'
import { voyage } from './scenarios/voyage'
import { build, hasTestBuild, removeBuild, serve } from './server'
import type { Browser, Page, Scenario } from './types'

/** The voyage takes minutes, so the others run beside it, one by one. */
const BESIDE = [
  leisure,
  resuming,
  betaTest,
  decks,
  favors,
  errand,
  pocket,
  offline,
  cheating,
  signIn,
  impatient,
  phone,
  pictures,
  outbreak,
]

const args = process.argv.slice(2)
const isKept = args.includes('--keep')
const names = args.filter(arg => !arg.startsWith('--'))
const isAsked = ({ name }: Scenario) =>
  names.length === 0 || names.includes(name)

const print = (line: string) => process.stdout.write(`${line}\n`)

let failures = 0

async function runScenario({ name, run }: Scenario) {
  const browser: Browser = await launch()
  const pages: Page[] = []
  const start = Date.now()
  try {
    await run({
      check: (what, passed, detail) => {
        const more = detail === undefined ? '' : `  ${JSON.stringify(detail)}`
        if (!passed) throw new Error(`${what}${more}`)
        print(`  ok    ${name}: ${what}${more}`)
      },
      visit: async options => {
        const visitor = await visit(browser, options)
        pages.push(visitor.page)
        return visitor
      },
    })
    print(`PASS  ${name}, ${Math.round((Date.now() - start) / 1000)} s`)
  } catch (error) {
    failures++
    print(`FAIL  ${name}: ${error instanceof Error ? error.stack : error}`)
    const folder = mkdtempSync(path.join(tmpdir(), 'bvp-e2e-fail-'))
    for (const [n, page] of pages.entries()) {
      const file = path.join(folder, `${name}-${n}.png`)
      await page.screenshot({ path: file }).catch(() => {})
      print(`      ${file}`)
    }
  }
  await browser.close()
}

async function runOn(command: 'start' | 'dev', lanes: Scenario[][]) {
  const wanted = lanes.map(lane => lane.filter(s => isAsked(s)))
  if (wanted.flat().length === 0) return
  const server = await serve(command)
  try {
    await Promise.all(
      wanted.map(async lane => {
        for (const scenario of lane) await runScenario(scenario)
      }),
    )
  } finally {
    await server.stop()
  }
}

async function main() {
  if (!(isKept && hasTestBuild())) {
    removeBuild()
    print('Building with the test hook...')
    build()
  }
  try {
    await runOn('start', [[voyage], BESIDE])
    await runOn('dev', [[dev]])
  } finally {
    if (!isKept) removeBuild()
  }
  print(failures === 0 ? 'All passed.' : `${failures} failed.`)
  process.exitCode = failures === 0 ? 0 : 1
}

// eslint-disable-next-line unicorn/prefer-top-level-await -- tsx runs this as CommonJS
void main()

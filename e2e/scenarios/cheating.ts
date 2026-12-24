import { newAccount, signUp } from '../account'
import { post } from '../api'
import { shows } from '../browser'
import { FORGED_SCORE } from '../constants'
import { act, board, isSame, planDay, readState } from '../game'
import { createGame, encodeActions, replay, RULES_VERSION } from '@/core'
import { formatScore } from '@/utils/format'
import type { Tools, Scenario, Visitor } from '../types'

const FORGED = formatScore(FORGED_SCORE)
const BOARD = '/leaderboard?board=all'

async function startRun({ context }: Visitor) {
  const { body } = await post(context, '/api/runs', { mode: 'free' })
  const plan = planDay(createGame(body.seed))
  return { ...body, plan, url: `/api/runs/${body.runId}/finish` }
}

/** Requests made by hand, as someone with the source code would. */
async function forgeRequests({ check, visit }: Tools) {
  const cheat = await visit()
  const { context, page } = cheat
  await page.goto('/account')
  const { name, email } = newAccount('Cheat')
  await signUp(page, { name, email })

  const run = await startRun(cheat)
  const { actions, to } = run.plan
  const log = encodeActions(actions)
  const send = (body: object, headers?: Record<string, string>) =>
    post(
      context,
      run.url,
      { log, rulesVersion: RULES_VERSION, ...body },
      headers,
    )

  const forged = { ...to.result, score: FORGED_SCORE }
  const made = { result: forged, score: FORGED_SCORE }
  const half = encodeActions(actions.slice(0, actions.length / 2))
  const longer = encodeActions([...actions, { t: 'wait' }])
  const refused = [
    ['half a log with a made-up score', { ...made, log: half }, 'bad_log'],
    ['a log with more after the end', { log: longer }, 'bad_log'],
    ['a log of junk', { log: `${log}!!` }, 'bad_log'],
    ['no log', { ...made, log: undefined }, 'bad_request'],
    ['other rules', { rulesVersion: RULES_VERSION + 1 }, 'rules_changed'],
  ] as const
  for (const [what, body, code] of refused) {
    const answer = await send(body)
    check(`refused: ${what}`, answer.body.error?.code === code, answer)
  }
  for (const headers of [{}, { Origin: 'https://example.com' }]) {
    const { status } = await send({}, headers as Record<string, string>)
    check('refused: sent from elsewhere', status === 403, status)
  }
  const other = await visit()
  await post(other.context, '/api/auth/sign-in/anonymous', {})
  const theft = await post(other.context, run.url, {
    log,
    rulesVersion: RULES_VERSION,
  })
  check('refused: the voyage of another player', theft.status === 404)

  await page.goto(BOARD)
  check('none of that is ranked', !(await shows(page, name)))

  const honest = await send(made)
  check(
    'a made-up score beside a real log is ignored',
    honest.status === 200 && isSame(honest.body.result, to.result),
    honest.body.result?.score,
  )
  const again = await send({ log: half })
  check('a finished voyage stays as it is', isSame(again.body, honest.body))

  const next = await startRun(cheat)
  const judged = replay(next.seed, log)
  const swapped = await post(context, next.url, {
    log,
    rulesVersion: RULES_VERSION,
  })
  check(
    'a log from another ship is played on this one',
    judged.ok && judged.result
      ? isSame(swapped.body.result, judged.result)
      : swapped.body.error?.code === 'bad_log',
    swapped.body.error?.code ?? swapped.body.result.score,
  )
  check('no console errors', cheat.errors.length === 0, cheat.errors)
}

/** Editing what the browser has stored, then letting the site send it. */
async function forgeStorage({ check, visit }: Tools) {
  const { page } = await visit()
  await page.goto('/account')
  const { name, email } = newAccount('Fiddle')
  await signUp(page, { name, email })
  await board(page, 'free')
  const { actions, to } = planDay(await readState(page))
  const real = formatScore(to.result!.score)

  await page.route('**/finish', (route: any) => route.abort())
  await act(page, actions)
  await page.getByRole('button', { name: 'Send again' }).waitFor()
  await page.evaluate((score: number) => {
    const unsent = JSON.parse(localStorage.getItem('bvp:unsent')!)
    unsent[0].result.score = score
    localStorage.setItem('bvp:unsent', JSON.stringify(unsent))
  }, FORGED_SCORE)
  await page.unroute('**/finish')

  await page.goto('/')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.getByText(`sent, ${real} points`).waitFor()
  check('a score edited in storage is ignored', true, real)
  await page.goto(BOARD)
  const row = await page.getByRole('row', { name }).textContent()
  check('the board has the real score', row.includes(real), row)
  check('and no forged one', !(await shows(page, FORGED)))
}

export const cheating: Scenario = {
  name: 'cheating',
  run: async tools => {
    await forgeRequests(tools)
    await forgeStorage(tools)
  },
}

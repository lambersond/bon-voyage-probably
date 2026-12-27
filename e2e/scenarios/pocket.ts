import { boardSeed, readState } from '../game'
import { go, readOn, skipTo } from '../play'
import { POCKETS } from '@/core/content/pocket-text'
import { sneakUpOn, type Player } from '@/test-utils/player'
import type { Scenario, Tools } from '../types'

/** A ship on which the first pocket is easy, and the steward notices. */
const SEED = 'hands-45'
const STORY = 'Say that you were putting $10 in'

const choose = (player: Player, label: string) =>
  player.answer(labels => labels.indexOf(label))

/** From behind, there is more than a talk. */
function reach(player: Player) {
  player.act({ t: 'interact' })
  choose(player, 'Reach into their pocket')
}

/** A hand in two pockets. One of the two notices. */
async function run({ check, visit }: Tools) {
  const { page, errors } = await visit()
  await boardSeed(page, SEED)
  await skipTo(page, player => readOn(player))
  const start = await readState(page)
  await skipTo(page, player => sneakUpOn(player, 'mate'))
  await page.getByText('Sneak up on').waitFor()
  check('from behind, one can sneak up', true)
  await go(page, player => player.act({ t: 'interact' }))
  await page.getByText(/^Three times in four/).waitFor()
  check('the answer says how often that works', true)
  await go(page, player => choose(player, 'Reach into their pocket'))
  await page.getByText(POCKETS.mate!.text).first().waitFor()
  const lucky = await readState(page)
  const found = lucky.stats.money - start.stats.money
  check('the pocket holds what it says', found === POCKETS.mate!.money, found)

  await skipTo(page, player => {
    readOn(player)
    sneakUpOn(player, 'steward')
  })
  await go(page, player => reach(player))
  await page.getByRole('button', { name: STORY }).waitFor()
  check('whoever notices wants to hear a story', true)
  await go(page, player => choose(player, STORY))
  const { stats } = await readState(page)
  check('it costs $10', stats.money === lucky.stats.money - 10, stats.money)
  check('and no suspicion', stats.suspicion <= start.stats.suspicion)
  check('no console errors', errors.length === 0, errors)
}

export const pocket: Scenario = { name: 'pocket', run }

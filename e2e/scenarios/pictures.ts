import { PNG } from 'pngjs'
import { shows } from '../browser'
import { boardSeed, playUntil } from '../game'
import type { Page, Scenario, Tools } from '../types'

/** The ship meets an iceberg in bright daylight. */
const SEED = 'ice-2'

const MODES = {
  'as drawn': {},
  // The system replaces the colors of the page, and what blends with them.
  'in high contrast': { forcedColors: 'active', colorScheme: 'dark' },
}

/**
 * How much more blue than red there is: a lot in the picture, nothing in a
 * black view, and less than nothing on the deck. The talk box covers the
 * lower half.
 */
async function blueOfUpperHalf(page: Page) {
  const shot = await page.locator('.view canvas').screenshot()
  const { data } = PNG.sync.read(shot)
  const upper = data.subarray(0, data.length / 2)
  const sumOf = (channel: number) =>
    upper.filter((_, i) => i % 4 === channel).reduce((sum, c) => sum + c, 0)
  return Math.round((sumOf(2) - sumOf(0)) / (upper.length / 4))
}

const meetIceberg = async (page: Page) => {
  await boardSeed(page, SEED)
  await playUntil(page, ({ dialogue }) => dialogue?.incident === 'iceberg')
}

async function run({ check, visit }: Tools) {
  for (const [name, options] of Object.entries(MODES)) {
    // Without motion, the picture is there at once.
    const { page } = await visit({ reducedMotion: 'reduce', ...options })
    await meetIceberg(page)
    await page.waitForFunction(
      () => globalThis.__game!.view!().scene === 'iceberg',
    )
    const blue = await blueOfUpperHalf(page)
    check(`the iceberg shows ${name}`, blue > 50, blue)
  }

  const { page } = await visit()
  await page.route('**/iceberg.png', (route: any) =>
    route.fulfill({ status: 404 }),
  )
  // Never answered, which must not hold up the start.
  await page.route('**/rogue-wave.png', () => {})
  await meetIceberg(page)
  // Long enough to see what Phaser draws for a missing picture.
  await page.waitForTimeout(500)
  const scene = await page.evaluate(() => globalThis.__game!.view!().scene)
  const isLost = await shows(page, 'The ship did not load')
  check('a voyage goes on without its picture', !isLost && !scene, scene)
}

export const pictures: Scenario = { name: 'pictures', run }

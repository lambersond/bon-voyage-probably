import { PNG } from 'pngjs'
import { boardSeed, playUntil } from '../game'
import type { Page, Scenario, Tools } from '../types'

/** The ship meets an iceberg in bright daylight. */
const SEED = 'ice-2'

const MODES = {
  'as drawn': {},
  // The system replaces the colors of the page, and what blends with them.
  'in high contrast': { forcedColors: 'active', colorScheme: 'dark' },
}

/** From 0 for black to 255. The talk box covers the lower half. */
async function brightnessOfUpperHalf(page: Page) {
  const shot = await page.locator('.view canvas').screenshot()
  const { data } = PNG.sync.read(shot)
  const upper = data.subarray(0, data.length / 2)
  const colors = upper.filter((_, i) => i % 4 !== 3)
  return Math.round(colors.reduce((sum, c) => sum + c, 0) / colors.length)
}

async function run({ check, visit }: Tools) {
  for (const [name, options] of Object.entries(MODES)) {
    // Without motion, the picture is there at once.
    const { page } = await visit({ reducedMotion: 'reduce', ...options })
    await boardSeed(page, SEED)
    await playUntil(page, ({ dialogue }) => dialogue?.incident === 'iceberg')
    await page.waitForFunction(
      () => globalThis.__game!.view!().scene === 'iceberg',
    )
    const brightness = await brightnessOfUpperHalf(page)
    check(`the iceberg shows ${name}`, brightness > 100, brightness)
  }
}

export const pictures: Scenario = { name: 'pictures', run }

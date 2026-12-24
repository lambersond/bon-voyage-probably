import type { Driver, Page } from './types'

export const KEYS = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
} as const

/** Real key presses. Takes turns between the keys that do the same thing. */
export function withKeys(page: Page): Driver {
  const presses = new Map<string, number>()
  const press = (keys: readonly string[]) => {
    const count = presses.get(keys[0]!) ?? 0
    presses.set(keys[0]!, count + 1)
    return page.keyboard.press(keys[count % keys.length])
  }
  return {
    go: dir => press(KEYS[dir]),
    use: () => press(['KeyE', 'Enter', 'Space']),
    wait: () => press(['KeyR']),
    confirm: () => press(['Space', 'KeyE', 'Enter']),
    choose: index => press([`Digit${index + 1}`]),
  }
}

/** Where each arm of the pad is, in thirds of its size. */
const ARMS = {
  up: [0.5, 0.17],
  down: [0.5, 0.83],
  left: [0.17, 0.5],
  right: [0.83, 0.5],
} as const

export async function armAt(page: Page, dir: keyof typeof ARMS) {
  const box = await page.getByRole('group', { name: 'Move' }).boundingBox()
  const [x, y] = ARMS[dir]
  return { x: box.x + box.width * x, y: box.y + box.height * y }
}

/** Real touches on the buttons a phone shows. */
export const withTouch = (page: Page): Driver => ({
  go: async dir => {
    const { x, y } = await armAt(page, dir)
    await page.touchscreen.tap(x, y)
  },
  use: () => page.getByRole('button', { name: 'Use', exact: true }).tap(),
  wait: () =>
    page
      .locator('.play-touch')
      .getByText(/^Wait \d\smin$/)
      .tap(),
  confirm: () => page.locator('[data-talk] p').nth(1).tap(),
  // At its start, not in the middle: the last tap on the text may have been
  // there, and the game ignores another tap on the same spot.
  choose: index =>
    page
      .locator('[data-talk] li button')
      .nth(index)
      .tap({ position: { x: 24, y: 16 } }),
})

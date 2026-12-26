import { inText, PRICE_LIST } from '@/core'

export const PORT = 4402
export const BASE_URL = `http://localhost:${PORT}`
export const PASSWORD = 'correct-horse-9'
export const FORGED_SCORE = 999_999
/** Takes one of each from the gift shop. */
export const BUY = PRICE_LIST.map(([id]) => `Buy the ${inText(id)}`)
export const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
}
/** On its side, where it is as wide as a computer but has no keys. */
export const TABLET = {
  ...PHONE,
  viewport: { width: 1180, height: 820 },
  deviceScaleFactor: 2,
}

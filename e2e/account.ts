import { PASSWORD } from './constants'
import type { Account, Page } from './types'

export const newAccount = (start: string): Account => {
  const name = `${start}${Date.now().toString(36).slice(-6)}`
  return { name, email: `${name}.private@example.com`.toLowerCase() }
}

/** Fills in the form as a person would, and waits for the account page. */
export async function signUp(page: Page, { name, email }: Account) {
  await page.getByLabel('Public name', { exact: true }).fill(name)
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Make my account' }).click()
  await page.getByRole('heading', { level: 1, name }).waitFor()
}

/** The totals on the account page, by label. */
export const readTotals = async (page: Page) =>
  Object.fromEntries(
    await page
      .locator('main dl > div')
      .evaluateAll((items: HTMLElement[]) =>
        items.map(item => [
          item.querySelector('dt')?.textContent,
          item.querySelector('dd')?.textContent,
        ]),
      ),
  ) as Record<string, string>

export const readUnlocked = (page: Page): Promise<string[]> =>
  page
    .locator('main li')
    .filter({ hasText: /Unlocked/ })
    .allInnerTexts()

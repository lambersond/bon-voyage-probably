import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { BASE_URL } from './constants'
import type { Browser, Page, Visitor } from './types'

const load = createRequire(path.resolve('package.json'))

/** Playwright is installed on the machine, not in the project. */
function findPlaywright() {
  try {
    return load('playwright')
  } catch {
    const folder = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' })
    return load(path.join(folder.trim(), 'playwright'))
  }
}

export const launch = (): Promise<Browser> =>
  findPlaywright().chromium.launch({
    // WebGL without a graphics card.
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  })

export async function visit(
  browser: Browser,
  options: Record<string, unknown> = {},
): Promise<Visitor> {
  const context = await browser.newContext({
    baseURL: BASE_URL,
    viewport: { width: 1280, height: 720 },
    ...options,
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('console', (message: any) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error: Error) => errors.push(error.message))
  return { context, page, errors }
}

/** Whether the page has this text where people can see it. */
export async function shows(page: Page, text: string) {
  const [body]: string[] = await page.locator('body').allInnerTexts()
  return body!.includes(text)
}

export const canvases = (page: Page): Promise<number> =>
  page.locator('canvas').count()

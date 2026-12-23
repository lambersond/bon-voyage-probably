/**
 * Collects the license notices of everything that reaches the browser into
 * public/licenses.txt. Run: npm run licenses
 * Run it again after an update, and add new packages that the pages load.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const PACKAGES = [
  'phaser',
  'react',
  'react-dom',
  'scheduler',
  'next',
  'better-auth',
  '@better-auth/core',
  '@better-fetch/fetch',
  'better-call',
  'defu',
  'nanostores',
  'clsx',
  'eventemitter3',
  '@swc/helpers',
  'tailwindcss',
  '@fontsource/press-start-2p',
]

/** Packages that Next.js carries with it. */
const IN_NEXT = ['process']

/** Code that Phaser carries with it, each with the notice in its source. */
const IN_PHASER = [
  ['Matter.js', 'physics/matter-js/lib/license.js'],
  ['Earcut', 'geom/polygon/Earcut.js'],
  ['Simplify.js', 'geom/polygon/Simplify.js'],
] as const

const REACT = readFileSync('node_modules/react/LICENSE', 'utf8')
const MIT_TERMS = REACT.slice(REACT.indexOf('Permission is'))

/** Bundled without a license file, so the notice is written out here. */
const OTHERS = [
  ['psrdnoise, in Phaser', '2021 Stefan Gustavson and Ian McEwan'],
  ['poly-decomp, in Phaser', '2013 Stefan Hedman'],
  ['core-js, in Next.js', '2014-2024 Denis Pushkarev'],
  ['whatwg-fetch, in Next.js', '2014-2023 GitHub, Inc.'],
  [
    'object-assign, in Next.js',
    'Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)',
  ],
] as const

function packageNotice(name: string) {
  const folder = `node_modules/${name}`
  const file = readdirSync(folder).find(f => /^licen[cs]e(\.md)?$/i.test(f))
  if (!file) throw new Error(`${name} has no license file.`)
  return readFileSync(`${folder}/${file}`, 'utf8')
}

/** The first comment with a copyright line, without its stars. */
function commentNotice(path: string) {
  const source = readFileSync(`node_modules/phaser/src/${path}`, 'utf8')
  const comments = source.match(/\/\*[\s\S]*?\*\//g) ?? []
  const notice = comments.find(text => text.includes('Copyright (c)'))
  if (!notice) throw new Error(`${path} has no notice.`)
  return notice.replaceAll(/^\s*\/?\*+\/? ?/gm, '')
}

const notices = [
  ...PACKAGES.map(name => [name, packageNotice(name)] as const),
  ...IN_NEXT.map(
    name =>
      [
        `${name}, in Next.js`,
        packageNotice(`next/dist/compiled/${name}`),
      ] as const,
  ),
  ...IN_PHASER.map(
    ([name, path]) => [`${name}, in Phaser`, commentNotice(path)] as const,
  ),
  ...OTHERS.map(
    ([name, owner]) =>
      [name, `MIT License\n\nCopyright (c) ${owner}\n\n${MIT_TERMS}`] as const,
  ),
]

const line = '='.repeat(72)
const text = notices
  .map(([name, notice]) => `${line}\n${name}\n${line}\n\n${notice.trim()}\n`)
  .join('\n')

writeFileSync(
  'public/licenses.txt',
  `Bon Voyage, Probably is built with the work of others. These are their\nlicenses, for everything that a page of this site loads.\n\n${text}`,
)

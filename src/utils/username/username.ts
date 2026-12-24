import {
  BLOCKED_ANYWHERE,
  BLOCKED_WORDS,
  HARMLESS,
  LOOKALIKE_PAIRS,
  LOOKALIKES,
  RESERVED_ANYWHERE,
  RESERVED_NAMES,
  RESERVED_WORDS,
  USERNAME_MAX,
  USERNAME_MIN,
} from './constants'

const folder = (lookalikes: Record<string, string>) => {
  const lookalike = new RegExp(Object.keys(lookalikes).join('|'), 'g')
  return (text: string) =>
    text.toLowerCase().replaceAll(lookalike, found => lookalikes[found]!)
}

/** One spelling for letters and digits that look the same: "Cr3w", "Admln". */
const fold = folder(LOOKALIKES)
/** The same, and "Adrnin". Only that would miss a bad word before an "n". */
const foldPairs = folder({ ...LOOKALIKES, ...LOOKALIKE_PAIRS })

/** A pattern for a word with any letter held down: "crew", "creeew". */
const stretched = (word: string) =>
  fold(word).replaceAll(/(.)\1*/g, run => `${run[0]}{${run.length},}`)

/** Three letters are too few to stretch: "mod" would refuse "mood". */
const anyOf = (words: string[]) =>
  words.map(word => (word.length < 4 ? fold(word) : stretched(word))).join('|')

const ADMIN = stretched('admin')

const REFUSED_NAME = new RegExp(
  `^(?:${anyOf([...RESERVED_NAMES, ...RESERVED_WORDS])})s?$`,
)

const REFUSED_WORD = new RegExp(
  [
    anyOf([...BLOCKED_ANYWHERE, ...RESERVED_ANYWHERE]),
    `^(?:${anyOf(BLOCKED_WORDS)})s?$`,
    `^(?:${anyOf(RESERVED_WORDS)})$`,
    // Not in the middle, as in "Badminton" and "SadMinion".
    `^${ADMIN}|${ADMIN}s?$`,
  ].join('|'),
)

/** Tries a word with and without the digits around it, in both spellings. */
const matches = (pattern: RegExp, word: string) =>
  [word, word.replaceAll(/^\d+|\d+$/g, '')].some(
    text => pattern.test(fold(text)) || pattern.test(foldPairs(text)),
  )

const isBlocked = (name: string) => {
  const rest = name.replaceAll(HARMLESS, '_')
  // "crew_1", "crew99", "cr3w", "c_r_e_w" and "NewCrew" all count as "crew".
  const words = [
    rest.replaceAll('_', ''),
    ...rest.split('_'),
    ...rest.split(/_|(?<=[a-z\d])(?=[A-Z])/),
  ]
  return (
    matches(REFUSED_NAME, name.replaceAll('_', '')) ||
    words.some(word => matches(REFUSED_WORD, word))
  )
}

/**
 * Says what is wrong with a username, or returns nothing when it is fine. The
 * sign-up form and the server share it.
 */
export function usernameProblem(name: string): string | undefined {
  if (name.length < USERNAME_MIN || name.length > USERNAME_MAX) {
    return `Use ${USERNAME_MIN} to ${USERNAME_MAX} characters.`
  }
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
    return 'Use letters, numbers and _ only, starting with a letter.'
  }
  if (isBlocked(name)) return 'That name is reserved or not allowed.'
}

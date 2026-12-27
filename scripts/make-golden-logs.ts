/**
 * Plays voyages and writes down where they lead, for the test that notices when
 * the rules change. Run it after raising RULES_VERSION: npm run golden
 */
import { writeFileSync } from 'node:fs'
import { encodeActions, PACES, RULES_VERSION } from '@/core'
import { EXPERT, playDay, playRandom, SENSIBLE } from '@/test-utils/bot'
import { goldenLog, type GoldenFile } from '@/test-utils/golden'
import { awake } from '@/test-utils/player'

/**
 * The first voyages see the whole day, at any pace, and do what others ask for,
 * every other one of them below deck as well.
 */
const CAREFUL = 12
/** Those up to here only do that, on all decks. The rest press anything. */
const HELPFUL = 24
/** Enough to give nearly every answer in the game at least once. */
const TRIES = 300

const given = new Set<string>()
const file: GoldenFile = { rulesVersion: RULES_VERSION, logs: [] }

for (let i = 0; i < TRIES; i++) {
  const seed = `golden-${i}`
  const player = awake(seed)
  const before = given.size
  player.onStep = ({ dialogue }, action) => {
    if (action.t === 'choose') given.add(dialogue!.choices[action.i]!.label)
  }
  if (i < HELPFUL) {
    player.act({ t: 'pace', steps: PACES[i % PACES.length]! })
    const style = i % 3 === 0 ? EXPERT : SENSIBLE
    const goals = i < CAREFUL
    const dares = !goals || i % 2 === 0
    playDay(player, { ...style, goals, helps: true, dares }, i + 1)
  } else playRandom(player, i + 1)

  // Only voyages with an answer that no earlier one gave are worth keeping.
  if (given.size === before) continue
  file.logs.push(goldenLog(seed, encodeActions(player.log)))
}

writeFileSync(
  'src/core/__tests__/golden-logs.json',
  `${JSON.stringify(file, undefined, 2)}\n`,
)

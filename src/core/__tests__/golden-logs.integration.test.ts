/** @jest-environment node */
import file from './golden-logs.json'
import { RULES_VERSION } from '@/core'
import { goldenLog, type GoldenFile, type GoldenLog } from '@/test-utils/golden'

const { rulesVersion, logs } = file as GoldenFile

const HELP =
  'The rules play an old log differently now. If that is on purpose, raise ' +
  'RULES_VERSION in src/core/constants.ts and run: npm run golden'

const play = ({ seed, log }: GoldenLog): GoldenLog | string => {
  try {
    return goldenLog(seed, log)
  } catch (error) {
    return String(error)
  }
}

describe('golden logs', () => {
  it('belong to this version of the rules', () => {
    expect({ help: 'Run: npm run golden', rulesVersion }).toEqual({
      help: 'Run: npm run golden',
      rulesVersion: RULES_VERSION,
    })
  })

  it.each(logs)('still lead to the same end: $seed', golden => {
    expect({ help: HELP, played: play(golden) }).toEqual({
      help: HELP,
      played: golden,
    })
  })
})

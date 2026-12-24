/*
 * The rules of the game. This folder must stay pure: no React, Phaser, DOM,
 * Date.now or Math.random. The browser and the server run the same code, and
 * the server recomputes every score by replaying the action log.
 *
 * Code outside this folder imports from here or from ./types, never deeper.
 */
export { ACHIEVEMENTS } from './achievements'
export { isCodeRed } from './code-red'
export {
  COMPANY,
  GUEST_RELATIONS,
  NOTICE_BOARD,
  RULES_VERSION,
  SHIP_SPEAKERS,
  TOWEL_ANIMAL,
  TWO_OF_THE_CREW,
} from './constants'
export { abandonRun } from './endings'
export {
  createGame,
  describeTarget,
  step,
  targetOf,
  type Target,
  waitMinutes,
} from './engine'
export { contains, isOpenAir, isWalkable, roomAt, STEP } from './grid'
export {
  dailySeed,
  decodeActions,
  encodeActions,
  MAX_ACTIONS,
  MAX_LOG_BYTES,
  replay,
} from './log'
export { generateShip } from './ship'
export { formatClock } from './time'
export type * from './types'

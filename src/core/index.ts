/*
 * The rules of the game. This folder must stay pure: no React, Phaser, DOM,
 * Date.now or Math.random. The browser and the server run the same code, and
 * the server recomputes every score by replaying the action log.
 *
 * Code outside this folder imports from here or from ./types, never deeper.
 */
export { ACHIEVEMENTS } from './achievements'
export { canHeal } from './body'
export { isCodeRed } from './code-red'
export {
  BANDAGE_BELOW,
  CLEAN_MINUTES,
  COMPANY,
  GUEST_RELATIONS,
  ILL_MINUTES,
  MINUTES_TO_HEAL,
  NOROVIRUS_HURTS,
  NOTICE_BOARD,
  PACES,
  REMEDIES,
  RULES_VERSION,
  SHIP_SPEAKERS,
  STANDARD_PACE,
  TOWEL_ANIMAL,
  TWO_OF_THE_CREW,
  WATER,
} from './constants'
export { isIll } from './context'
export { abandonRun } from './endings'
export {
  createGame,
  describeTarget,
  isSqueeze,
  step,
  targetOf,
  type Target,
  waitMinutes,
} from './engine'
export { favorViews, noteOf, purposesOf, wishSign } from './favors'
export {
  contains,
  isOnTheWay,
  isOpenAir,
  isWalkable,
  isWater,
  lockedRoomAt,
  roomAt,
  roomsBeside,
  STEP,
} from './grid'
export { inText, ITEMS, likenessOf, PRICE_LIST } from './items'
export { gains, goalPlace } from './places'
export {
  dailySeed,
  decodeActions,
  encodeActions,
  MAX_ACTIONS,
  MAX_LOG_BYTES,
  replay,
} from './log'
export { generateShip } from './ship'
export { formatClock, SUN } from './time'
export { blockersOf, isZombie, satisfaction } from './undead'
export { FEE_MINUTES, FEES, SLOWER } from './zombies'
export type * from './types'

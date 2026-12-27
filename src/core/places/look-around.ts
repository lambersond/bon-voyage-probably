import { DUTY_BOARD, FIRST_LOOKS } from '../content'
import { flag, moodOf, remark, setFlag, type Ctx } from '../context'
import { offLimits, roomAt } from '../grid'

/** The first look at a room where no guest should be. Once for each kind. */
export function lookAround(c: Ctx) {
  const { player, ship } = c.s
  const room = roomAt(ship, player.x, player.y)
  if (!room || c.y.urgent || offLimits(ship, player) === 0) return
  const look = FIRST_LOOKS[room.kind]
  const seen = `looked:${room.kind}`
  if (look && !flag(c, seen) && remark(c, look)) setFlag(c, seen)
}

/** What is up on the board of the crew that the player has not read yet. */
export function readBoard(c: Ctx): string | undefined {
  const mood = moodOf(c)
  const n = DUTY_BOARD.findIndex(
    ({ when }, i) => when(mood) && !flag(c, `board:${i}`),
  )
  if (n === -1) return undefined
  setFlag(c, `board:${n}`)
  return DUTY_BOARD[n]!.text
}

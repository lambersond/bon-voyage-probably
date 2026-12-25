import { CHAR_OFFSET, TILE } from '../atlas'
import { restingPose } from './pose'
import { awake, restSpots, settleDown } from '@/test-utils/player'
import type { PastimeId, RoomKind } from '@/core'

/** The pose of a player who rests, on a chair in this room if given. */
const poseOf = (id: PastimeId, room?: RoomKind) => {
  const p = awake('restful')
  settleDown(p, id, room ? p.props('chair', room) : restSpots(p, id))
  const { player } = p.state
  const pastime = p.state.pastime!
  const { at } = pastime
  const pose = restingPose(p.state, pastime)!
  return {
    ...pose,
    /** The tile that the middle of the picture is on. */
    on: {
      x: Math.floor((pose.x - CHAR_OFFSET.dx + TILE / 2) / TILE),
      y: Math.floor((pose.y - CHAR_OFFSET.dy + TILE / 2) / TILE),
    },
    at,
    player: { x: player.x, y: player.y },
    looks: player.facing,
  }
}

describe('game/deck/pose', () => {
  it('should lean over from where the player stands', () => {
    const pose = poseOf('railing')
    expect(pose.facing).toBe(pose.looks)
    const toward = {
      x: pose.at.x - pose.player.x,
      y: pose.at.y - pose.player.y,
    }
    const moved = {
      x: Math.sign(pose.x - CHAR_OFFSET.dx - pose.player.x * TILE),
      y: Math.sign(pose.y - CHAR_OFFSET.dy - pose.player.y * TILE),
    }
    expect(moved).toEqual(toward)
  })

  it('should keep someone on the edge of the pool out of it', () => {
    const pose = poseOf('poolside')
    expect(pose.on).toEqual(pose.player)
  })

  it('should lie on the deck chair, face up', () => {
    const pose = poseOf('deckChair')
    expect(pose.on).toEqual(pose.at)
    expect(pose.facing).toBe('down')
  })

  it('should sit the way the chair stands', () => {
    const table = poseOf('chair', 'bar')
    expect(table.on).toEqual(table.at)
    const stage = poseOf('chair', 'theatre')
    expect(stage.facing).toBe('up')
    expect(stage.rows).toBeLessThan(table.rows)
  })
})

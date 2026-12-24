import { CHAR_OFFSET, TILE } from '../atlas'
import { restingPose } from './pose'
import { awake, type Player, type Spot } from '@/test-utils/player'
import type { PastimeId } from '@/core'

/** The pose of a player who rests on the nearest of these. */
const poseOn = (id: PastimeId, spots: (p: Player) => Spot[], answer = '') => {
  const p = awake('restful')
  while (!p.state.pastime) {
    if (p.state.dialogue) {
      p.answer(labels => Math.max(0, labels.indexOf(answer)))
    } else p.approach(spots(p))
  }
  expect(p.state.pastime.id).toBe(id)
  const { at } = p.state.pastime
  const { player } = p.state
  const pose = restingPose(p.state, p.state.pastime)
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
    const pose = poseOn('railing', p => p.tiles('railing'))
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

  it('should show only the head of someone in the water', () => {
    const pose = poseOn('swim', p => p.tiles('pool'), 'Go for a swim')
    expect(pose.on).toEqual(pose.at)
    expect(pose.rows).toBeLessThan(15)
  })

  it('should keep someone on the edge of the pool out of it', () => {
    const pose = poseOn('poolside', p => p.tiles('pool'), 'Sit on the edge')
    expect(pose.on).toEqual(pose.player)
  })

  it('should lie on the deck chair, face up', () => {
    const pose = poseOn('deckChair', p => p.props('deckChair'), 'Lie down')
    expect(pose.on).toEqual(pose.at)
    expect(pose.facing).toBe('down')
  })

  it('should sit the way the chair stands', () => {
    const table = poseOn('chair', p => p.props('chair', 'bar'), 'Just sit')
    expect(table.on).toEqual(table.at)
    const stage = poseOn('chair', p => p.props('chair', 'theatre'), 'Just sit')
    expect(stage).toMatchObject({ facing: 'up', isBehind: true })
  })
})

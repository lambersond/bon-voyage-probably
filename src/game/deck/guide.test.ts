import { arrowPose, tileAhead } from './guide'
import { routeTo } from './route'
import { STEP, type GameState } from '@/core'
import { exploringSession, openWay } from '@/test-utils/client/sessions'

const hurryTo = (state: GameState, target: { x: number; y: number }) => ({
  ...state,
  urgent: { label: 'Run', minutesLeft: 20, target },
})

describe('game/deck/guide', () => {
  it('should point nowhere without a countdown', () => {
    expect(tileAhead(exploringSession().getState())).toBeUndefined()
  })

  it('should point at a goal that is close by', () => {
    const state = exploringSession().getState()
    const [dx, dy] = STEP[openWay(state, 2)]
    const target = {
      x: state.player.x + dx * 2,
      y: state.player.y + dy * 2,
    }
    expect(tileAhead(hurryTo(state, target))).toEqual(target)
  })

  it('should point along the walk when the goal is far away', () => {
    const state = exploringSession().getState()
    const muster = state.ship.rooms.find(room => room.kind === 'muster')!
    const target = { x: muster.x + 1, y: muster.y + 1 }
    const route = routeTo(state, target)
    expect(route.length).toBeGreaterThan(6)

    expect(tileAhead(hurryTo(state, target))).toEqual(route[4])
  })

  it('should hang over the goal once it is in sight', () => {
    expect(arrowPose({ x: 0, y: 0 }, { x: 3, y: 2 }, true, 1)).toEqual({
      texture: 'straight',
      angle: 90,
      x: 56,
      y: 18,
    })
  })

  it.each([
    { way: 'right', ahead: { x: 5, y: 0 }, texture: 'straight', angle: 0 },
    { way: 'down', ahead: { x: 0, y: 5 }, texture: 'straight', angle: 90 },
    { way: 'up', ahead: { x: 0, y: -5 }, texture: 'straight', angle: -90 },
    { way: 'down right', ahead: { x: 5, y: 5 }, texture: 'slanted', angle: 0 },
    { way: 'up left', ahead: { x: -5, y: -5 }, texture: 'slanted', angle: 180 },
  ])('should turn $way', ({ ahead, texture, angle }) => {
    const pose = arrowPose({ x: 0, y: 0 }, ahead, false, 0)
    expect(pose.texture).toBe(texture)
    expect((pose.angle + 360) % 360).toBe((angle + 360) % 360)
  })
})

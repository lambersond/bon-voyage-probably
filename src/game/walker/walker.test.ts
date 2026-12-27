import { STEP_MS } from './constants'
import { AFTER_TALK_MS, INSISTING_MS, RIM_MS, TURN_MS, Walker } from './walker'
import { isWater, STEP, type Dir, type PastimeId } from '@/core'
import {
  clearTiles,
  climbingSession,
  ropedOffSession,
  exploringSession,
  openWay,
  restingSession,
} from '@/test-utils/client/sessions'

const FRAME_MS = 1000 / 60
const OTHER: Record<Dir, Dir> = {
  up: 'left',
  down: 'left',
  left: 'up',
  right: 'up',
}

/** A walker that already looks along a clear stretch of floor. */
const setUp = (steps = 3) => {
  const session = exploringSession()
  const dir = openWay(session.getState(), steps)
  session.dispatch({ t: 'face', dir })
  const walker = new Walker(session)
  const run = (ms: number) => {
    for (let left = ms; left > 0; left -= FRAME_MS) walker.update(FRAME_MS)
  }
  const { player } = session.getState()
  /** Tiles walked since the start. */
  const walked = () => {
    const now = session.getState().player
    return Math.abs(now.x - player.x) + Math.abs(now.y - player.y)
  }
  return { session, dir, walker, run, walked }
}

/** Someone at rest, who looks at the thing they rest on. */
const setUpAtRest = (id: PastimeId) => {
  const session = restingSession(id)
  const walker = new Walker(session)
  const run = (ms: number) => {
    for (let left = ms; left > 0; left -= FRAME_MS) walker.update(FRAME_MS)
  }
  return { session, walker, run, ...session.getState().player }
}

/** Someone who faces the stairs down. */
const setUpAtStairs = (session = climbingSession()) => {
  const walker = new Walker(session)
  const run = (ms: number) => {
    for (let left = ms; left > 0; left -= FRAME_MS) walker.update(FRAME_MS)
  }
  return { session, walker, run, end: session.getState().ship.stairs[0]!.to }
}

/** Someone who has just stopped talking. */
const setUpAfterTalk = () => {
  jest.useFakeTimers()
  const { session, walker } = setUp()
  const dispatch = jest.spyOn(session, 'dispatch').mockReturnValue(true)
  const explore = session.getState()
  const getState = jest.spyOn(session, 'getState')
  getState.mockReturnValue({ ...explore, phase: 'dialogue' })
  walker.update(FRAME_MS)
  getState.mockReturnValue(explore)
  /** The game may have drawn only one picture in that time. */
  const useAfter = (ms: number) => {
    jest.advanceTimersByTime(ms)
    walker.use()
    walker.update(FRAME_MS)
  }
  return { dispatch, useAfter }
}

describe('game/walker', () => {
  afterEach(() => jest.useRealTimers())

  it('should only turn on the first tap in a new direction', () => {
    const { session, dir, walker, run, walked } = setUp()
    const { clock } = session.getState()

    walker.press(OTHER[dir])
    walker.release(OTHER[dir])
    run(500)

    expect(session.getState().player.facing).toBe(OTHER[dir])
    expect(session.getState().clock).toBe(clock)
    expect(walked()).toBe(0)
  })

  it('should walk after a turn when the key stays down', () => {
    const { session, walker, run, walked } = setUp()
    const { player } = session.getState()
    const back = (['up', 'down', 'left', 'right'] as const).find(
      way => way !== player.facing && clearTiles(session.getState(), way) > 0,
    )!

    walker.press(back)
    run(TURN_MS / 2)
    expect(walker.moving).toBe(false)
    run(TURN_MS)
    expect(walker.moving).toBe(true)
    expect(walked()).toBe(0)
  })

  it('should hand the step to the game on arrival, not at the start', () => {
    const { session, dir, walker, run, walked } = setUp()
    walker.press(dir)
    walker.release(dir)

    walker.update(1)
    walker.update(STEP_MS / 2)
    expect(walker.progress).toBeCloseTo(0.5)
    expect(walked()).toBe(0)

    run(STEP_MS)
    expect(walked()).toBe(1)
    expect(walker.moving).toBe(false)
    expect(session.actions.at(-1)).toEqual({ t: 'move', dir })
  })

  it('should chain steps evenly while a key is held', () => {
    const { dir, walker, run, walked } = setUp(3)
    walker.press(dir)

    run(STEP_MS * 3 + FRAME_MS * 2)

    expect(walked()).toBe(3)
    expect(walker.steps).toBe(3)
  })

  it('should follow the last key, and the earlier one after a release', () => {
    const { dir, walker } = setUp()
    walker.press(dir)
    walker.press(OTHER[dir])
    walker.release(OTHER[dir])

    walker.update(FRAME_MS)

    expect(walker.facing).toBe(dir)
  })

  it.each([
    { brisk: true, hurry: false, share: 0.5 },
    { brisk: false, hurry: true, share: 0.5 },
    { brisk: true, hurry: true, share: 1 },
  ])(
    'should take $share of the usual time when brisk is $brisk and hurry is $hurry',
    ({ brisk, hurry, share }) => {
      const { dir, walker, walked } = setUp()
      walker.setBrisk(brisk)
      walker.setHurry(hurry)
      walker.press(dir)
      walker.release(dir)
      walker.update(1)

      walker.update(STEP_MS * share - 1)
      expect(walked()).toBe(0)
      walker.update(1)
      expect(walked()).toBe(1)
    },
  )

  it('should finish a step at the speed it began with', () => {
    const { dir, walker, run } = setUp()
    walker.press(dir)
    run(STEP_MS / 2)
    const half = walker.progress
    walker.setHurry(true)
    expect(walker.progress).toBe(half)
  })

  it('should tell the game about a bump once, then pause', () => {
    const { session, walker, run } = setUp()
    const wall = (['up', 'down', 'left', 'right'] as const).find(
      way => clearTiles(session.getState(), way) === 0,
    )
    if (!wall) throw new Error('No wall here. Try another seed.')
    session.dispatch({ t: 'face', dir: wall })
    const { x, y } = session.getState().player
    const dispatch = jest.spyOn(session, 'dispatch')

    walker.press(wall)
    run(100)

    expect(dispatch).toHaveBeenCalledTimes(1)
    expect(dispatch).toHaveBeenCalledWith({ t: 'move', dir: wall })
    expect(session.getState().player).toMatchObject({ x, y })
    expect(walker.moving).toBe(false)
  })

  it('should use and wait once per press', () => {
    const { session, walker, run } = setUp()
    const dispatch = jest.spyOn(session, 'dispatch')

    walker.wait()
    run(100)
    expect(dispatch.mock.calls).toEqual([[{ t: 'wait' }]])

    dispatch.mockClear()
    walker.use()
    run(100)
    expect(dispatch.mock.calls).toEqual([[{ t: 'interact' }]])
  })

  it('should take the time of two steps to squeeze past a zombie', () => {
    const { session, dir, walker, run } = setUp()
    const state = session.getState()
    const { player, ship } = state
    const [dx, dy] = STEP[dir]
    const spot = { x: player.x + dx, y: player.y + dy }
    const npcs = [{ ...ship.npcs[0]!, ...spot, undead: 'roaming' as const }]
    jest
      .spyOn(session, 'getState')
      .mockReturnValue({ ...state, ship: { ...ship, npcs } })
    const dispatch = jest.spyOn(session, 'dispatch').mockReturnValue(true)

    walker.use()
    run(STEP_MS * 2)
    expect(walker.moving).toBe(true)
    expect(dispatch).not.toHaveBeenCalled()

    run(FRAME_MS * 2)
    expect(walker.moving).toBe(false)
    expect(dispatch.mock.calls).toEqual([[{ t: 'interact' }]])
  })

  it('should let the player rest while a key is still down', () => {
    const { session, walker, run, facing } = setUpAtRest('railing')
    session.dispatch({ t: 'interact' })
    expect(session.getState().pastime).toBeUndefined()

    walker.press(facing)
    walker.use()
    run(1000)
    expect(session.getState().pastime).toMatchObject({ id: 'railing' })

    walker.press(facing)
    run(FRAME_MS)
    expect(session.getState().pastime).toBeUndefined()
  })

  it('should let no minute of rest go by for someone who got up', () => {
    const { session, walker, run, facing } = setUpAtRest('chair')
    const start = session.getState()
    walker.rest()
    run(FRAME_MS)
    expect(session.getState().clock).toBe(start.clock + 1)

    walker.press(facing)
    walker.release(facing)
    run(FRAME_MS)
    walker.rest()
    run(STEP_MS)
    expect(session.getState().player).not.toEqual(start.player)
    expect(session.getState().clock).toBeLessThanOrEqual(start.clock + 2)
  })

  it('should swim at half the speed, with the minutes between strokes', () => {
    const { session, walker, run, facing } = setUpAtRest('swim')
    const { clock, player } = session.getState()
    walker.press(facing)
    run(FRAME_MS)
    walker.rest()
    run(STEP_MS * 2 - FRAME_MS * 2)
    expect(session.getState()).toMatchObject({ clock, player })

    run(FRAME_MS * 3)
    expect(session.getState().clock).toBe(clock + 1)
    expect(session.getState().player).not.toEqual(player)
    expect(walker.moving).toBe(true)
  })

  it('should not stop a swimmer who finds nothing to use', () => {
    const { session, walker, run, facing } = setUpAtRest('swim')
    walker.press(facing)
    walker.use()
    run(FRAME_MS * 2)
    expect(walker.moving).toBe(true)
    expect(session.getState().pastime).toMatchObject({ id: 'swim' })
  })

  it('should stop at the rim until the key was held for a moment', () => {
    const { session, walker, run, facing } = setUpAtRest('swim')
    const [dx, dy] = STEP[facing]
    const isAtRim = () => {
      const { player, ship } = session.getState()
      return !isWater(ship, player.x + dx, player.y + dy)
    }
    walker.press(facing)
    while (!isAtRim()) run(FRAME_MS)
    run(RIM_MS)
    expect(walker.moving).toBe(false)
    run(FRAME_MS * 2)
    expect(walker.moving).toBe(true)
  })

  it('should pause at stairs, climb them slowly, and stay there', () => {
    const { session, walker, run, end } = setUpAtStairs()
    session.dispatch({ t: 'face', dir: 'left' })
    walker.press('up')
    run(RIM_MS)
    expect(walker.climbing).toBe(false)
    run(FRAME_MS * 2)
    expect(walker.climbing).toBe(true)
    run(STEP_MS * 1.5)
    expect(walker.climbing).toBe(true)
    run(STEP_MS)
    // The key is still down. It must not lead straight back.
    run(RIM_MS * 3)
    expect(session.getState().player).toEqual({ ...end, facing: 'down' })
  })

  it('should not set off for another deck when there is a rope', () => {
    const { session, walker, run } = setUpAtStairs(ropedOffSession())
    const { player } = session.getState()
    walker.press('up')
    run(FRAME_MS)
    expect(walker.moving).toBe(true)
    expect(walker.climbing).toBe(false)
    run(STEP_MS * 2)
    expect(session.getState().dialogue?.choices).toHaveLength(2)
    expect(session.getState().player).toEqual(player)
  })

  it('should climb stairs for whoever uses them', () => {
    const { session, walker, run, end } = setUpAtStairs()
    walker.use()
    run(FRAME_MS)
    expect(walker.climbing).toBe(true)
    run(STEP_MS * 2)
    expect(session.getState().player).toEqual({ ...end, facing: 'down' })
    expect(session.actions.at(-1)).toEqual({ t: 'interact' })
  })

  it('should not take a player into the water by a slip', () => {
    const { session, walker, run, facing, x, y } = setUpAtRest('poolside')
    const away = facing === 'up' ? 'down' : 'up'
    session.dispatch({ t: 'face', dir: away })
    walker.press(facing)
    walker.press(facing)
    run(RIM_MS / 2)
    walker.release(facing)
    run(RIM_MS)
    expect(session.getState().player).toMatchObject({ x, y, facing })
    expect(walker.moving).toBe(false)

    walker.press(facing)
    run(FRAME_MS)
    expect(walker.moving).toBe(true)
    // Climbing in takes as long as two steps.
    run(STEP_MS * 2 - FRAME_MS * 2)
    expect(session.getState().player).toMatchObject({ x, y })
  })

  it('should finish the step under way after clear, and then stop', () => {
    const { dir, walker, run, walked } = setUp()
    walker.press(dir)
    run(STEP_MS / 2)

    walker.clear()
    run(STEP_MS * 3)

    expect(walked()).toBe(1)
  })

  it('should drop all input while someone is talking', () => {
    const { session, dir, walker, run, walked } = setUp()
    const state = session.getState()
    jest
      .spyOn(session, 'getState')
      .mockReturnValueOnce({ ...state, phase: 'dialogue' })
    walker.press(dir)

    run(STEP_MS * 2)

    expect(walked()).toBe(0)
  })

  it('should not talk again for someone who presses on after a talk', () => {
    const { dispatch, useAfter } = setUpAfterTalk()
    for (let n = 0; n < 3; n++) useAfter(450)
    expect(dispatch).not.toHaveBeenCalled()

    useAfter(AFTER_TALK_MS)
    expect(dispatch).toHaveBeenCalledWith({ t: 'interact' })
  })

  it.each([100, 250, 450])(
    'should give in to someone who presses every %d ms after a talk',
    ms => {
      const { dispatch, useAfter } = setUpAfterTalk()
      for (let at = ms; at < INSISTING_MS; at += ms) useAfter(ms)
      expect(dispatch).not.toHaveBeenCalled()

      useAfter(ms)
      expect(dispatch).toHaveBeenCalledWith({ t: 'interact' })
    },
  )
})

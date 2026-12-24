import { AFTER_TALK_MS, INSISTING_MS, STEP_MS, TURN_MS, Walker } from './walker'
import {
  clearTiles,
  exploringSession,
  openWay,
  restingSession,
} from '@/test-utils/client/sessions'
import type { Dir, PastimeId } from '@/core'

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

  it('should get the player up before the step off a chair', () => {
    const { session, walker, run, facing, x, y } = setUpAtRest('chair')
    walker.press(facing)
    walker.release(facing)
    run(FRAME_MS)
    expect(walker.moving).toBe(true)
    expect(session.getState().pastime).toBeUndefined()
    expect(session.getState().player).toMatchObject({ x, y })

    run(STEP_MS)
    expect(session.getState().player).not.toMatchObject({ x, y })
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

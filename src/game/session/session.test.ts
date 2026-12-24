import { GameSession } from './session'
import {
  replay,
  RULES_VERSION,
  type Dir,
  type GameEvent,
  type GameState,
} from '@/core'
import { DIRS } from '@/game/atlas'
import {
  exploringSession,
  newSession,
  openWay,
  playOut,
} from '@/test-utils/client/sessions'

describe('game/session', () => {
  it('should log only the actions that change something', () => {
    const session = exploringSession()
    const before = session.actions.length

    expect(session.dispatch({ t: 'advance' })).toBe(false)
    expect(session.actions).toHaveLength(before)
    expect(session.dispatch({ t: 'wait' })).toBe(true)
    expect(session.actions).toHaveLength(before + 1)
  })

  it('should log only where the player ends up after turning on the spot', () => {
    const session = exploringSession()
    const { facing } = session.getState().player
    const [first, second] = DIRS.filter(dir => dir !== facing) as [Dir, Dir]
    const before = session.actions.length
    const turn = (...dirs: Dir[]) => {
      for (const dir of dirs) session.dispatch({ t: 'face', dir })
      return session.actions.slice(before)
    }

    expect(turn(first, second)).toEqual([{ t: 'face', dir: second }])
    expect(turn(facing)).toEqual([])
    expect(turn(second, facing, first)).toEqual([{ t: 'face', dir: first }])
    expect(replay(session.info.seed, session.toSaved().log)).toMatchObject({
      ok: true,
      state: session.getState(),
    })
  })

  it('should tell listeners after the state has changed, until they leave', () => {
    const session = newSession()
    const seen: number[] = []
    const stop = session.subscribe(() => seen.push(session.actions.length))

    session.dispatch({ t: 'advance' })
    stop()
    session.dispatch({ t: 'advance' })

    expect(seen).toEqual([1])
  })

  it('should pass on every event with the new state', () => {
    const session = exploringSession()
    const events: GameEvent[] = []
    const states: GameState[] = []
    session.onEvent((event, state) => {
      events.push(event)
      states.push(state)
    })

    session.dispatch({ t: 'move', dir: openWay(session.getState(), 1) })

    expect(events).toContainEqual({ t: 'moved' })
    expect(new Set(states)).toEqual(new Set([session.getState()]))
  })

  it('should still call a listener that was removed by an earlier one', () => {
    const session = newSession()
    const second = jest.fn()
    session.subscribe(() => stopSecond())
    const stopSecond = session.subscribe(second)

    session.dispatch({ t: 'advance' })
    session.dispatch({ t: 'advance' })

    expect(second).toHaveBeenCalledTimes(1)
  })

  it('should restore a saved voyage by replaying it', () => {
    const session = exploringSession()
    session.dispatch({ t: 'wait' })
    const saved = session.toSaved()

    const restored = GameSession.restore(saved)

    expect(restored?.getState()).toEqual(session.getState())
    expect(restored?.visited).toEqual(session.visited)
    expect(restored?.toSaved()).toEqual(saved)
  })

  it('should not restore a voyage that cannot go on', () => {
    const over = newSession()
    playOut(over)
    const saved = newSession().toSaved()

    expect(GameSession.restore(over.toSaved())).toBeUndefined()
    expect(GameSession.restore({ ...saved, log: '?!' })).toBeUndefined()
    expect(
      GameSession.restore({ ...saved, rulesVersion: RULES_VERSION + 1 }),
    ).toBeUndefined()
  })
})

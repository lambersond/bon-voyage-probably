import { GameSession } from './session'
import {
  replay,
  roomAt,
  roomsInSight,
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
  restingSession,
} from '@/test-utils/client/sessions'
import { Player } from '@/test-utils/player'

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

  it('should log that a turn got the player up, also when it is undone', () => {
    const session = restingSession()
    const { facing } = session.getState().player
    const other = DIRS.find(dir => dir !== facing)!
    const before = session.actions.length

    session.dispatch({ t: 'face', dir: other })
    session.dispatch({ t: 'face', dir: facing })
    session.dispatch({ t: 'wait' })

    expect(session.getState().pastime).toBeUndefined()
    expect(session.actions.slice(before)).toEqual([
      { t: 'interact' },
      { t: 'wait' },
    ])
    expect(replay(session.info.seed, session.toSaved().log)).toMatchObject({
      ok: true,
      state: session.getState(),
    })
  })

  it('should let a swimmer turn without getting out', () => {
    const session = restingSession('swim')
    const { facing } = session.getState().player
    const other = DIRS.find(dir => dir !== facing)!
    const before = session.actions.length

    session.dispatch({ t: 'face', dir: other })

    expect(session.getState().pastime).toMatchObject({ id: 'swim' })
    expect(session.actions.slice(before)).toEqual([{ t: 'face', dir: other }])
  })

  it('should know a room from its doorway on, and from then on', () => {
    const session = exploringSession()
    const player = new Player(session.getState())
    const { ship } = player.state
    const home = roomAt(ship, player.state.player.x, player.state.player.y)!
    expect([...session.visited]).toEqual([home.id])

    const inDoorway = () => {
      const { x, y } = session.getState().player
      return roomAt(ship, x, y) === undefined
    }
    while (!inDoorway()) {
      const way = player.toward((x, y) => !roomAt(ship, x, y))!
      const move = { t: 'move', dir: way.dir! } as const
      player.act(move)
      session.dispatch(move)
    }
    const { x, y } = session.getState().player
    const seen = roomsInSight(ship, x, y).map(({ id }) => id)
    expect(seen).toContain(home.id)
    expect(seen).not.toEqual([home.id])
    expect([...session.visited].toSorted()).toEqual(seen.toSorted())

    // One step on, the room behind is out of sight.
    session.dispatch({ t: 'move', dir: session.getState().player.facing })
    expect([...session.visited]).toEqual(expect.arrayContaining(seen))
    const restored = GameSession.restore(session.toSaved())
    expect(restored?.visited).toEqual(session.visited)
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

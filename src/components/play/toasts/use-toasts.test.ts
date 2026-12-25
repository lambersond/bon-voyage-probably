import { act, renderHook } from '@testing-library/react'
import { useToasts } from './use-toasts'
import { newSession } from '@/test-utils/client/sessions'

/** The texts on the screen, and a way to send more from the game. */
const setup = () => {
  const session = newSession()
  const onEvent = jest.spyOn(session, 'onEvent')
  const { result } = renderHook(() => useToasts(session))
  const [listener] = onEvent.mock.calls[0]!
  return {
    shown: () => result.current.map(({ text }) => text),
    send: (texts: string[]) =>
      act(() => {
        for (const text of texts) {
          listener({ t: 'toast', text }, session.getState())
        }
      }),
  }
}

describe('components/play/toasts/use-toasts', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('should show every message of a long action, but three at most', () => {
    const { shown, send } = setup()
    const texts = ['Find water.', 'Missed: trivia', 'Missed: dinner', 'Bed.']
    send(texts)
    expect(shown()).toEqual(texts.slice(0, 3))

    act(() => jest.advanceTimersByTime(2400))
    expect(shown()).toEqual(texts.slice(1))
  })

  it('should not line up the same message again and again', () => {
    const { shown, send } = setup()
    send(['Not now.', 'Not now.', 'Not now.', 'Find water.'])
    expect(shown()).toEqual(['Not now.', 'Find water.'])

    act(() => jest.advanceTimersByTime(2400))
    send(['Not now.'])
    expect(shown()).toEqual(['Find water.', 'Not now.'])
  })
})

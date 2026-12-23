import { fireEvent, render, screen } from '@testing-library/react'
import { useRepeatGuard } from './use-repeat-guard'

/** Set to false once there was time to read the answers. */
let isUnread = true

const setUp = () => {
  const onAnswer = jest.fn()
  const handle = { confirm: jest.fn(), move: jest.fn(), choose: jest.fn() }
  const talk = { current: { ...handle, isUnread: () => isUnread } }
  const Screen = () => (
    <div {...useRepeatGuard(talk)}>
      <button type='button'>Next</button>
      <ol data-talk>
        <li>
          <button type='button' onClick={onAnswer}>
            Stage dive
          </button>
        </li>
      </ol>
    </div>
  )
  render(<Screen />)
  return onAnswer
}

/** Clicks after a while. Without a place it is a key that clicks. */
const click = (name: string, afterMs: number, place?: [number, number]) => {
  jest.advanceTimersByTime(afterMs)
  const [clientX, clientY] = place ?? [0, 0]
  fireEvent.click(screen.getByRole('button', { name }), {
    detail: place ? 1 : 0,
    clientX,
    clientY,
  })
}

describe('components/play/game/use-repeat-guard', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    isUnread = true
  })
  afterEach(() => jest.useRealTimers())

  it('should not take the answer under "Next" before it was read', () => {
    const onAnswer = setUp()
    click('Next', 0, [100, 100])
    for (let n = 0; n < 5; n++) click('Stage dive', 2000, [104, 97])
    expect(onAnswer).not.toHaveBeenCalled()

    isUnread = false
    click('Stage dive', 600, [104, 97])
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })

  it.each([100, 250, 450])(
    'should never answer for someone who clicks one spot every %d ms',
    ms => {
      const onAnswer = setUp()
      click('Next', 0, [100, 100])
      isUnread = false
      for (let n = 0; n < 50; n++) click('Stage dive', ms, [104, 97])
      expect(onAnswer).not.toHaveBeenCalled()

      // It does not take long to get out of that.
      click('Stage dive', 600, [104, 97])
      expect(onAnswer).toHaveBeenCalledTimes(1)
    },
  )

  it('should not take an answer that opened under the finger', () => {
    const onAnswer = setUp()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Next' }), {
      clientX: 100,
      clientY: 100,
    })
    click('Stage dive', 700, [100, 100])
    expect(onAnswer).not.toHaveBeenCalled()
  })

  it('should let an answer somewhere else through at once, and again', () => {
    const onAnswer = setUp()
    click('Next', 0, [100, 100])
    click('Stage dive', 200, [100, 140])
    click('Stage dive', 200, [100, 140])
    expect(onAnswer).toHaveBeenCalledTimes(2)
  })

  it('should leave keys alone', () => {
    const onAnswer = setUp()
    click('Next', 0, [0, 0])
    click('Stage dive', 200)
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })
})

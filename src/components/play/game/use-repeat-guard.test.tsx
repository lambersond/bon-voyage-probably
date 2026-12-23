import { fireEvent, render, screen } from '@testing-library/react'
import { useRepeatGuard } from './use-repeat-guard'

const setUp = ({ isMeant }: { isMeant: boolean }) => {
  const onAnswer = jest.fn()
  const talk = {
    confirm: jest.fn(),
    move: jest.fn(),
    choose: jest.fn(),
    isMeant: jest.fn(() => isMeant),
  }
  const Screen = () => (
    <div {...useRepeatGuard({ current: talk })}>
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
  return { onAnswer, isMeant: talk.isMeant }
}

/** Clicks after a while. Without a place it is a key that clicks. */
const click = (name: string, afterMs: number, place?: [number, number]) => {
  jest.advanceTimersByTime(afterMs)
  const button = screen.getByRole('button', { name })
  if (!place) return fireEvent.click(button, { detail: 0 })
  const [clientX, clientY] = place
  fireEvent.pointerDown(button, { clientX, clientY })
  fireEvent.click(button, { detail: 1, clientX, clientY })
}

describe('components/play/game/use-repeat-guard', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('should keep back an answer under "Next" that is not meant', () => {
    const { onAnswer, isMeant } = setUp({ isMeant: false })
    click('Next', 0, [100, 100])
    click('Stage dive', 300, [104, 97])
    click('Stage dive', 900, [101, 99])

    expect(onAnswer).not.toHaveBeenCalled()
    // Only the talk can tell, and it needs the time since the last click.
    expect(isMeant.mock.calls).toEqual([[300], [900]])
  })

  it('should let an answer under "Next" through once it is meant', () => {
    const { onAnswer } = setUp({ isMeant: true })
    click('Next', 0, [100, 100])
    click('Stage dive', 600, [104, 97])
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })

  it('should count from where a press began', () => {
    const { onAnswer, isMeant } = setUp({ isMeant: false })
    const place = { clientX: 100, clientY: 100 }
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Next' }), place)
    jest.advanceTimersByTime(700)
    // The answers have opened under the finger, which lets go of one of them.
    const answer = screen.getByRole('button', { name: 'Stage dive' })
    fireEvent.click(answer, { ...place, detail: 1 })
    expect(isMeant).toHaveBeenCalledWith(700)
    expect(onAnswer).not.toHaveBeenCalled()
  })

  it('should let an answer somewhere else through at once, and again', () => {
    const { onAnswer } = setUp({ isMeant: false })
    click('Next', 0, [100, 100])
    click('Stage dive', 200, [100, 140])
    click('Stage dive', 200, [100, 140])
    expect(onAnswer).toHaveBeenCalledTimes(2)
  })

  it('should leave keys alone', () => {
    const { onAnswer } = setUp({ isMeant: false })
    click('Next', 0, [0, 0])
    click('Stage dive', 200)
    expect(onAnswer).toHaveBeenCalledTimes(1)
  })
})

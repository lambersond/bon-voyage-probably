import { createRef } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import '@/test-utils/client/browser-apis'
import { Talk } from './talk'
import { nextChoice } from './utils'
import { newSession } from '@/test-utils/client/sessions'
import type { TalkHandle } from './types'
import type { DialogueView } from '@/core'

const CHOICES = [
  { label: 'Pay', disabled: true, hint: 'You have $3' },
  { label: 'Apologize' },
  { label: 'Run' },
]
/** Longer than any page takes to type, and than any guard. */
const LATER_MS = 5000

const setUp = (changes: Partial<DialogueView> = {}) => {
  const session = newSession()
  const dispatch = jest.spyOn(session, 'dispatch').mockReturnValue(true)
  const handle = createRef<TalkHandle>()
  const dialogue = {
    speaker: 'Purser',
    pages: ['Good evening. This is about the towels.', 'All of the towels.'],
    page: 0,
    choices: [],
    ...changes,
  }
  const talk = (page: number) => (
    <Talk
      ref={handle}
      session={session}
      dialogue={{ ...dialogue, page }}
      ship={session.getState().ship}
    />
  )
  const { rerender } = render(talk(dialogue.page))
  return {
    dispatch,
    handle: () => handle.current!,
    turnTo: (page: number) => rerender(talk(page)),
  }
}

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms))

/** Types out the page, and not a moment longer. */
const typeOut = () => act(() => jest.advanceTimersToNextTimer(20))

/** Types out the page. The time to read the answers starts after that. */
const waitForAnswers = () => {
  wait(LATER_MS)
  wait(LATER_MS)
}

describe('components/play/talk', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('should read the whole page to screen readers at once', () => {
    setUp()
    expect(
      screen.getByText('Purser: Good evening. This is about the towels.'),
    ).toHaveAttribute('aria-live', 'assertive')
  })

  it('should finish typing first, and turn the page after that', () => {
    const { dispatch } = setUp()
    wait(200)

    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
    expect(dispatch).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(dispatch).toHaveBeenCalledWith({ t: 'advance' })
  })

  it('should ignore keys right after a new page', () => {
    const { dispatch, handle, turnTo } = setUp()
    wait(LATER_MS)
    turnTo(1)

    act(() => handle().confirm())
    expect(screen.getByRole('button', { name: 'Skip' })).toBeInTheDocument()

    wait(LATER_MS)
    act(() => handle().confirm())
    expect(dispatch).toHaveBeenCalledTimes(1)
  })

  it('should show the answers only when the last page is typed out', () => {
    const { turnTo } = setUp({ choices: CHOICES })
    wait(LATER_MS)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    turnTo(1)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    wait(LATER_MS)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    // Ready for the keyboard, but no answer is picked yet.
    expect(screen.getByRole('list')).toHaveFocus()
  })

  it.each([100, 250, 450])(
    'should not answer for someone who presses every %d ms, until they insist',
    ms => {
      const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
      typeOut()
      const press = () => {
        wait(ms)
        act(() => handle().confirm())
      }
      for (let at = ms; at < 2500; at += ms) press()
      expect(screen.getByRole('list')).toHaveFocus()

      for (let at = 0; at < 1500; at += ms) press()
      expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 1 })
    },
  )

  it('should tell when a press in the same spot means an answer', () => {
    const { handle } = setUp({ page: 1, choices: CHOICES })
    typeOut()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    wait(1100)
    // Too soon to have read them, however calm.
    expect(handle().isMeant(1100)).toBe(false)
    wait(200)
    expect(handle().isMeant(600)).toBe(true)
    expect(handle().isMeant(300)).toBe(false)
    wait(1300)
    // Whoever is still pressing by now has seen that the talk has stopped.
    expect(handle().isMeant(100)).toBe(true)
  })

  it('should not take an answer in the moment the answers open', () => {
    const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
    typeOut()
    act(() => handle().choose(1))
    expect(dispatch).not.toHaveBeenCalled()

    wait(400)
    act(() => handle().choose(1))
    expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 1 })
  })

  it.each([
    { name: 'too soon', presses: [750], isPointing: false },
    { name: 'after a pause', presses: [850], isPointing: true },
    { name: 'after a wasted press', presses: [100, 550], isPointing: false },
  ])('should wait for the key that reads on: $name', testCase => {
    const { handle } = setUp({ page: 1, choices: CHOICES })
    typeOut()
    for (const afterMs of testCase.presses) {
      wait(afterMs)
      act(() => handle().confirm())
    }
    const answer = screen.getByRole('button', { name: /Apologize/ })
    expect(document.activeElement === answer).toBe(testCase.isPointing)
  })

  it('should give in to someone who tries again', () => {
    const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
    typeOut()
    const press = (afterMs: number) => {
      wait(afterMs)
      act(() => handle().confirm())
    }

    press(600)
    expect(screen.getByRole('list')).toHaveFocus()
    press(600)
    expect(screen.getByRole('button', { name: /Apologize/ })).toHaveFocus()
    expect(dispatch).not.toHaveBeenCalled()
    press(600)
    expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 1 })
  })

  it('should point at an answer first, and take it with the next press', () => {
    const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
    waitForAnswers()
    act(() => handle().confirm())
    expect(screen.getByRole('button', { name: /Apologize/ })).toHaveFocus()
    // The second half of a double press.
    wait(100)
    act(() => handle().confirm())
    expect(dispatch).not.toHaveBeenCalled()

    wait(LATER_MS)
    act(() => handle().confirm())
    expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 1 })
  })

  it('should not answer when the text is tapped', () => {
    const { dispatch } = setUp({ page: 1, choices: CHOICES })
    waitForAnswers()
    const [text] = screen.getAllByText('All of the towels.')
    for (let n = 0; n < 5; n++) {
      fireEvent.click(text!)
      wait(LATER_MS)
    }
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('should not take an answer that is crossed out', () => {
    const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
    waitForAnswers()
    const pay = screen.getByRole('button', { name: /Pay/ })

    expect(pay).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('You have $3')).toBeInTheDocument()
    fireEvent.click(pay)
    act(() => handle().choose(0))
    act(() => handle().choose(7))
    expect(dispatch).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /Run/ }))
    expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 2 })
  })

  it('should move past crossed out answers with the keyboard', () => {
    const { dispatch, handle } = setUp({ page: 1, choices: CHOICES })
    waitForAnswers()

    act(() => handle().move(-1))
    expect(screen.getByRole('button', { name: /Run/ })).toHaveFocus()
    act(() => handle().confirm())

    expect(dispatch).toHaveBeenCalledWith({ t: 'choose', i: 2 })
  })

  it('should find the next open answer in both directions', () => {
    expect(nextChoice(CHOICES, undefined, 1)).toBe(1)
    expect(nextChoice(CHOICES, undefined, -1)).toBe(2)
    expect(nextChoice(CHOICES, 2, 1)).toBe(1)
    expect(nextChoice(CHOICES, 1, -1)).toBe(2)
  })
})

import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import { useControls } from './use-controls'
import { Walker } from '@/game/walker'
import { newSession } from '@/test-utils/client/sessions'
import type { PanelName } from './types'

const setUp = ({
  talking = false,
  panel,
}: { talking?: boolean; panel?: PanelName } = {}) => {
  const walker = new Walker(newSession())
  const spies = {
    press: jest.spyOn(walker, 'press'),
    release: jest.spyOn(walker, 'release'),
    use: jest.spyOn(walker, 'use'),
    wait: jest.spyOn(walker, 'wait'),
    setHurry: jest.spyOn(walker, 'setHurry'),
    clear: jest.spyOn(walker, 'clear'),
  }
  const talk = {
    confirm: jest.fn(),
    choose: jest.fn(),
    move: jest.fn(),
    isMeant: jest.fn(),
  }
  const setPanel = jest.fn()
  const { unmount } = renderHook(() =>
    useControls({ walker, talk: { current: talk }, talking, panel, setPanel }),
  )
  return { ...spies, talk, setPanel, unmount }
}

const tap = (key: string, code = '', more = {}) =>
  fireEvent.keyDown(document.body, { key, code, ...more })

describe('components/play/game/use-controls', () => {
  it('should walk by where the key is, not by its letter', () => {
    const { press, release } = setUp()
    tap('z', 'KeyW')
    tap('ArrowLeft', 'ArrowLeft')
    fireEvent.keyUp(document.body, { key: 'z', code: 'KeyW' })
    expect(press.mock.calls).toEqual([['up'], ['left']])
    expect(release).toHaveBeenCalledWith('up')
  })

  it('should use, wait and hurry', () => {
    const { use, wait, setHurry } = setUp()
    tap('e')
    tap('Enter')
    tap(' ')
    tap('r')
    expect(use).toHaveBeenCalledTimes(3)
    expect(wait).toHaveBeenCalledTimes(1)
    tap('Shift', 'ShiftLeft', { shiftKey: true })
    expect(setHurry).toHaveBeenLastCalledWith(true)
    fireEvent.keyUp(document.body, { key: 'Shift' })
    expect(setHurry).toHaveBeenLastCalledWith(false)
    // Still held from before a conversation, when the walker forgot it.
    tap('W', 'KeyW', { shiftKey: true })
    expect(setHurry).toHaveBeenLastCalledWith(true)
  })

  it.each([
    ['Escape', 'pause'],
    ['M', 'map'],
    ['l', 'goals'],
    ['h', 'health'],
  ])('should open a panel with %s: %s', (key, name) => {
    const { setPanel } = setUp()
    tap(key)
    expect(setPanel.mock.calls).toEqual([[name]])
  })

  it('should steer the conversation while someone talks', () => {
    const { talk, press, use, wait } = setUp({ talking: true })
    tap('ArrowDown', 'ArrowDown')
    tap('w', 'KeyW')
    tap('2')
    tap('Enter')
    tap('r')
    expect(talk.move.mock.calls).toEqual([[1], [-1]])
    expect(talk.choose).toHaveBeenCalledWith(1)
    expect(talk.confirm).toHaveBeenCalledTimes(1)
    for (const spy of [press, use, wait]) expect(spy).not.toHaveBeenCalled()
  })

  it.each([
    ['plain', '3', 'Digit3'],
    ['with Shift held to hurry', '#', 'Digit3'],
    ['on a French keyboard', '"', 'Digit3'],
    ['on the number pad', '3', 'Numpad3'],
  ])('should answer with a number: %s', (_, key, code) => {
    const { talk } = setUp({ talking: true })
    tap(key, code)
    expect(talk.choose).toHaveBeenCalledWith(2)
  })

  it.each([
    ['map', 'm', 'h'],
    ['health', 'h', 'm'],
  ] as const)(
    'should do nothing behind the %s but close it with the same key',
    (panel, same, other) => {
      const { press, setPanel } = setUp({ panel })
      tap('w', 'KeyW')
      tap('Escape')
      tap(other)
      tap(same, '', { repeat: true })
      expect(press).not.toHaveBeenCalled()
      expect(setPanel).not.toHaveBeenCalled()
      tap(same)
      expect(setPanel.mock.calls).toEqual([[undefined]])
    },
  )

  it('should leave shortcuts, repeats and other keys to the browser', () => {
    const { press, use } = setUp()
    expect(tap('r', 'KeyR', { ctrlKey: true })).toBe(true)
    expect(tap('q', 'KeyQ')).toBe(true)
    // Held keys must not scroll the page either.
    expect(tap('w', 'KeyW', { repeat: true })).toBe(false)
    expect(press).not.toHaveBeenCalled()
    expect(use).not.toHaveBeenCalled()
  })

  it('should let a focused button and a text box keep their keys', () => {
    const { use } = setUp()
    render(
      <>
        <button type='button'>Map</button>
        <details>
          <summary>Done: 2</summary>
        </details>
        <input aria-label='name' />
      </>,
    )
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    fireEvent.keyDown(screen.getByText('Done: 2'), { key: 'Enter' })
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'e' })
    expect(use).not.toHaveBeenCalled()
  })

  it('should let go of everything when the window loses focus', () => {
    const { clear, press, unmount } = setUp()
    globalThis.dispatchEvent(new Event('blur'))
    expect(clear).toHaveBeenCalledTimes(1)
    unmount()
    tap('w', 'KeyW')
    expect(press).not.toHaveBeenCalled()
  })
})

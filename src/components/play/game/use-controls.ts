import { useEffect, useEffectEvent, type RefObject } from 'react'
import type { TalkHandle } from '../talk'
import type { PanelName } from './types'
import type { Dir } from '@/core'
import type { Walker } from '@/game/walker'

/** By place on the keyboard, so other layouts get the same shape. */
const DIRS: Record<string, Dir> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
}

/** Keys that open a panel. All but Esc close it again. */
const PANELS: Record<string, PanelName> = {
  escape: 'pause',
  b: 'bag',
  h: 'health',
  l: 'goals',
  m: 'map',
}

/** The digit on the key: Shift, or a French layout, turns 1 into a sign. */
const digitOf = ({ key, code }: KeyboardEvent) =>
  /^[1-9]$/.exec(key)?.[0] ?? /^Digit([1-9])$/.exec(code)?.[1]

const FORM = 'input, textarea, select, [contenteditable]'

/** The keyboard, for walking, talking and opening panels. */
export const useControls = ({
  walker,
  talk,
  talking,
  panel,
  setPanel,
}: {
  walker: Walker
  talk: RefObject<TalkHandle | null>
  talking: boolean
  panel: PanelName | undefined
  setPanel: (panel: PanelName | undefined) => void
}) => {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
      return
    }
    const target = event.target instanceof Element ? event.target : undefined
    if (target?.closest(FORM)) return
    // Asked for every key, because a conversation makes the walker forget it.
    walker.setHurry(event.shiftKey)

    const key = event.key.toLowerCase()
    const opens = PANELS[key]
    if (panel) {
      // Esc is handled by the dialog itself.
      const isAgain = opens === panel && key !== 'escape' && !event.repeat
      if (isAgain) setPanel(undefined)
      return
    }

    const dir = DIRS[event.code]
    const digit = digitOf(event)
    const press = key === 'enter' || key === ' '
    // A button that has focus keeps its own Enter and Space.
    const button = target?.closest('button, a, summary')
    if (press && button && !button.closest('[data-talk]')) return

    const isOurs = dir || press || digit || opens || key === 'e' || key === 'r'
    if (!isOurs) return
    event.preventDefault()
    if (event.repeat) return

    if (opens) return setPanel(opens)
    if (talking) {
      if (press || key === 'e') talk.current?.confirm()
      else if (dir === 'up') talk.current?.move(-1)
      else if (dir === 'down') talk.current?.move(1)
      else if (digit) talk.current?.choose(Number(digit) - 1)
      return
    }
    if (dir) walker.press(dir)
    else if (press || key === 'e') walker.use()
    else if (key === 'r') walker.wait()
  })

  useEffect(() => {
    const down = (event: KeyboardEvent) => onKeyDown(event)
    const up = (event: KeyboardEvent) => {
      if (event.key === 'Shift') walker.setHurry(false)
      const dir = DIRS[event.code]
      if (dir) walker.release(dir)
    }
    const drop = () => walker.clear()
    globalThis.addEventListener('keydown', down)
    globalThis.addEventListener('keyup', up)
    window.addEventListener('blur', drop)
    document.addEventListener('visibilitychange', drop)
    return () => {
      globalThis.removeEventListener('keydown', down)
      globalThis.removeEventListener('keyup', up)
      window.removeEventListener('blur', drop)
      document.removeEventListener('visibilitychange', drop)
      drop()
    }
  }, [walker])

  // Letting go of a key inside a panel is easy to miss, so start fresh.
  useEffect(() => {
    if (panel) walker.clear()
  }, [panel, walker])
}

import { useRef, useState, type PointerEvent } from 'react'
import { directionAt } from './utils'
import type { Dir } from '@/core'
import type { Walker } from '@/game/walker'

/** Follows one finger on the pad and walks the way it points. */
export const usePad = (walker: Walker) => {
  const finger = useRef<number | undefined>(undefined)
  const held = useRef<Dir | undefined>(undefined)
  const [lit, setLit] = useState<Dir>()

  const aim = (dir?: Dir) => {
    if (dir === held.current) return
    if (held.current) walker.release(held.current)
    if (dir) walker.press(dir)
    held.current = dir
    setLit(dir)
  }

  const track = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    aim(
      directionAt(
        (event.clientX - box.left) / box.width - 0.5,
        (event.clientY - box.top) / box.height - 0.5,
      ),
    )
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (finger.current !== undefined) return
    event.preventDefault()
    finger.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    track(event)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId === finger.current) track(event)
  }

  const lift = (event: PointerEvent) => {
    if (event.pointerId !== finger.current) return
    finger.current = undefined
    aim()
  }

  return {
    lit,
    handlers: {
      onClick: () => {
        // Browsers give a wide finger to the nearest thing that takes clicks.
      },
      onPointerDown,
      onPointerMove,
      onPointerUp: lift,
      onPointerCancel: lift,
      onLostPointerCapture: lift,
    },
  }
}

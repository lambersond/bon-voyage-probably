import {
  useRef,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  type SyntheticEvent,
} from 'react'
import type { TalkHandle } from '../talk'

/** Clicks this close together are in the same spot. */
const SAME_SPOT_PX = 32
/** Nobody who clicks this fast is reading. */
const MASHING_MS = 500
const NOWHERE = { x: -Infinity, y: -Infinity, at: -Infinity }

const isAnswer = ({ target }: SyntheticEvent) =>
  (target as Element).closest('[data-talk] li') !== null

/**
 * Answers open right where "Next" or "Use" was. Whoever goes on clicking there
 * has not read them yet, so for a moment that spot takes no answer. The result
 * goes on an element around everything that can be clicked.
 */
export const useRepeatGuard = (talk: RefObject<TalkHandle | null>) => {
  const last = useRef(NOWHERE)

  /** A talk can open under a finger, so it matters where a press began. */
  const onPointerDownCapture = (event: PointerEvent) => {
    if (isAnswer(event)) return
    const { clientX: x, clientY: y } = event
    last.current = { x, y, at: performance.now() }
  }

  const onClickCapture = (event: MouseEvent) => {
    // A key can click too, but not in a place. Keys have their own guard.
    if (event.detail === 0) return
    const { clientX: x, clientY: y } = event
    const at = performance.now()
    const before = last.current
    last.current = { x, y, at }
    if (!isAnswer(event)) return

    if (Math.hypot(x - before.x, y - before.y) >= SAME_SPOT_PX) {
      // Whoever aims at an answer may try again at once.
      last.current = NOWHERE
    } else if (at - before.at < MASHING_MS || talk.current?.isUnread()) {
      event.stopPropagation()
    }
  }

  return { onPointerDownCapture, onClickCapture }
}

import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { nextChoice } from './utils'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import type { TalkHandle } from './types'
import type { DialogueView } from '@/core'
import type { GameSession } from '@/game/session'

const TICK_MS = 28
const LETTERS_PER_TICK = 2
/** Ignore presses this long, so mashing never picks an answer unread. */
const PAGE_GUARD_MS = 160
const CHOICE_GUARD_MS = 350
/** The key that also reads on needs a longer pause to mean an answer. */
const CONFIRM_GUARD_MS = 800
/** Nobody who presses again this soon is reading. */
const MASHING_MS = 500
/** Answers that have been there this long have been seen. */
const SEEN_MS = 1200
/** And whoever is still pressing after this long means it, at any speed. */
const INSISTING_MS = 2500

/** Types out one page, then lets the player pick an answer or go on. */
export const useTalkPage = (
  session: GameSession,
  { pages, page, choices }: DialogueView,
  ref: Ref<TalkHandle>,
) => {
  const text = pages[page] ?? ''
  const isLast = page >= pages.length - 1
  const calm = useReducedMotion()
  const [typed, setTyped] = useState(0)
  const [picked, setPicked] = useState<number>()
  /** When the page appeared. Presses that come too soon move it. */
  const quietSince = useRef(Infinity)
  const askedAt = useRef(Infinity)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const list = useRef<HTMLOListElement>(null)
  const done = calm || typed >= text.length
  const asking = done && isLast && choices.length > 0

  useEffect(() => {
    quietSince.current = performance.now()
  }, [])

  useEffect(() => {
    if (done) return
    const timer = setInterval(
      () => setTyped(n => n + LETTERS_PER_TICK),
      TICK_MS,
    )
    return () => clearInterval(timer)
  }, [done])

  useEffect(() => {
    if (!asking) return
    askedAt.current = performance.now()
    quietSince.current = askedAt.current
    list.current?.focus({ preventScroll: true })
  }, [asking])

  const askedForMs = () => performance.now() - askedAt.current

  /** A press that comes too soon does not count, nor does one right after it. */
  const isTooSoon = (guardMs: number) => {
    const now = performance.now()
    if (now - quietSince.current >= guardMs) return false
    if (asking && askedForMs() < INSISTING_MS) {
      const rest = Math.min(guardMs, MASHING_MS)
      quietSince.current = Math.max(quietSince.current, now + rest - guardMs)
    }
    return true
  }

  const choose = (index: number) => {
    if (!asking || isTooSoon(CHOICE_GUARD_MS)) return
    if (choices[index] && !choices[index].disabled) {
      session.dispatch({ t: 'choose', i: index })
    }
  }

  /** Goes on reading. Never answers, so a tap on the text is harmless. */
  const readOn = () => {
    if (asking || isTooSoon(PAGE_GUARD_MS)) return
    if (done) session.dispatch({ t: 'advance' })
    else setTyped(text.length)
  }

  const move = (by: number) => {
    if (!asking) return
    const next = nextChoice(choices, picked, by)
    setPicked(next)
    buttons.current[next]?.focus()
  }

  /** The key that does everything. It has to point at an answer first. */
  const confirm = () => {
    if (!asking) return readOn()
    if (picked !== undefined) return choose(picked)
    if (isTooSoon(CONFIRM_GUARD_MS)) return
    move(1)
    quietSince.current = performance.now()
  }

  const isMeant = (sinceLastMs: number) =>
    askedForMs() >= INSISTING_MS ||
    (askedForMs() >= SEEN_MS && sinceLastMs >= MASHING_MS)

  useImperativeHandle(ref, () => ({ confirm, choose, move, isMeant }))

  return {
    text,
    isLast,
    done,
    asking,
    /** How many letters show so far. */
    shown: done ? text.length : typed,
    picked,
    setPicked,
    buttons,
    list,
    choose,
    readOn,
  }
}

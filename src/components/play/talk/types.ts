/** What the keyboard can do to a conversation, and what a click has to know. */
export interface TalkHandle {
  confirm: () => void
  move: (by: number) => void
  choose: (index: number) => void
  /** Whether a press where the last one was, that long ago, means an answer. */
  isMeant: (sinceLastMs: number) => boolean
}

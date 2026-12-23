/** What the keyboard can do to a conversation, and what a click has to know. */
export interface TalkHandle {
  confirm: () => void
  move: (by: number) => void
  choose: (index: number) => void
  /** The answers have only just come up. */
  isUnread: () => boolean
}

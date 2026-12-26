import type { Mood } from '../content'

/** A last line. With a condition, it is only said when that is true. */
export type Epitaph = string | { text: string; when: (m: Mood) => boolean }

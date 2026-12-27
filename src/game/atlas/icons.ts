import type { EmoteName, IconName } from './types'

export const ICONS: readonly IconName[] = [
  'health',
  'hydration',
  'money',
  'suspicion',
  'outbreak',
  'clock',
  'list',
  'bag',
  'stairs',
]
export const iconFrame = (name: IconName) => ICONS.indexOf(name)

export const EMOTES: readonly EmoteName[] = [
  'alert',
  'question',
  'music',
  'sick',
  'star',
]
export const emoteFrame = (name: EmoteName) => EMOTES.indexOf(name)

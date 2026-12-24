import type { Npc, Prop } from '../types'

export interface Target {
  npc?: Npc
  prop?: Prop
  /** Name of a scene for a bare tile. */
  tile?: 'pool' | 'railing'
}

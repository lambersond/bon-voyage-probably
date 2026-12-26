import type { Npc, Prop, Room, Stairs } from '../types'

export interface Target {
  npc?: Npc
  prop?: Prop
  tile?: 'pool' | 'railing'
  /** The room behind a locked door. */
  door?: Room
  stairs?: Stairs
}

import { useSyncExternalStore } from 'react'
import {
  getServerVoyage,
  getVoyage,
  subscribeVoyage,
  type Voyage,
} from '@/game/voyage'

export const useVoyage = (): Voyage =>
  useSyncExternalStore(subscribeVoyage, getVoyage, getServerVoyage)

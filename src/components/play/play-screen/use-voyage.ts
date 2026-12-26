import { useSyncExternalStore } from 'react'
import {
  getServerVoyage,
  getVoyage,
  subscribeVoyage,
  type Voyage,
} from '@/game/voyage'

const isTestRun = (voyage: Voyage) =>
  'session' in voyage && voyage.session.info.mode === 'test'

/** The voyage under way, if it is of the kind that is played on this page. */
export function useVoyage(isTest: boolean): Voyage {
  const voyage = useSyncExternalStore(
    subscribeVoyage,
    getVoyage,
    getServerVoyage,
  )
  return isTestRun(voyage) === isTest ? voyage : getServerVoyage()
}

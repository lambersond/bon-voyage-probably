import { billUnderDoor } from './bill-under-door'
import { clipboardScenes } from './clipboard'
import { deckChairWar } from './deck-chair-war'
import { dodgyShrimp } from './dodgy-shrimp'
import { iceberg } from './iceberg'
import { powerLoss } from './power-loss'
import { publicVomiting } from './public-vomiting'
import { railingSelfie } from './railing-selfie'
import { rogueWave } from './rogue-wave'
import { sickCabinMate } from './sick-cabin-mate'
import { suspicionScenes } from './suspicion'
import { toiletDash } from './toilet-dash'
import { towelAnimals } from './towel-animals'
import { unsinkable } from './unsinkable'
import { wrongDoor } from './wrong-door'
import { zombies } from './zombies'
import type { SceneFn } from '../context'
import type { IncidentId } from '../types'
import type { Incident } from './types'

/** The order feeds the random draws. Changing it changes every voyage. */
export const INCIDENTS: readonly Incident[] = [
  sickCabinMate,
  publicVomiting,
  dodgyShrimp,
  toiletDash,
  deckChairWar,
  powerLoss,
  billUnderDoor,
  wrongDoor,
  towelAnimals,
  railingSelfie,
  rogueWave,
  iceberg,
  unsinkable,
]

/** With the one that is drawn apart from all others. */
const ALL_INCIDENTS = [...INCIDENTS, zombies]

export const ruleOf = (id: IncidentId) =>
  ALL_INCIDENTS.find(q => q.id === id)!.rule

export const incidentScenes: Record<string, SceneFn> = {
  ...suspicionScenes,
  ...clipboardScenes,
  ...Object.fromEntries(ALL_INCIDENTS.flatMap(q => Object.entries(q.scenes))),
}

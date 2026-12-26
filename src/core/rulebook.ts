import { accident, incidentScenes, missedMuster, waveHits } from './incidents'
import { placeScenes } from './places'
import { likeItHere } from './zombies'
import type { Rulebook } from './context'

/** Everything `context` and `minute` need from the layers above them. */
export const RULEBOOK: Rulebook = {
  scenes: { ...placeScenes, ...incidentScenes },
  timeUp: {
    toilet: accident,
    muster: missedMuster,
    wave: waveHits,
    fee: likeItHere,
  },
}

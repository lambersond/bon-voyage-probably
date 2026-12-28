import { PICTURES } from '../atlas'
import type { ScenePicture } from './types'
import type { GameState, IncidentId } from '@/core'

/** Incidents that come with a picture. Most of them fill the view. */
const SCENES: Partial<Record<IncidentId, ScenePicture>> = {
  iceberg: {
    ...PICTURES.iceberg,
    alt: 'An iceberg beside the ship.',
    x: 0,
    y: 0,
    isDaylit: true,
  },
  rogueWave: {
    ...PICTURES.rogueWave,
    alt: 'A wave taller than the ship.',
    x: 0,
    y: 0,
  },
  zombies: {
    ...PICTURES.satisfaction,
    alt: 'Four green guests giving a thumbs-up, and a chart of guest satisfaction. The line runs right off the chart.',
    x: 0,
    y: 0,
  },
  // Above the talk box, beside whoever stands in the middle.
  unsinkable: {
    ...PICTURES.brochure,
    alt: 'A framed brochure: The unsinkable ship, with an asterisk.',
    x: 142,
    y: 10,
    makesWay: true,
  },
}

export const SCENE_PICTURES = Object.values(SCENES)

/** The picture that goes with what is being said, if there is one. */
export const sceneFor = ({ dialogue }: GameState): ScenePicture | undefined => {
  if (!dialogue?.incident) return
  const scene = SCENES[dialogue.incident]
  const isLastPage = dialogue.page === dialogue.pages.length - 1
  return scene?.makesWay && isLastPage ? undefined : scene
}

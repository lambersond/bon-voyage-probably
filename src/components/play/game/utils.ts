import { PICTURES } from '@/game/atlas'
import { daylight } from '@/game/deck/light'
import type { ScenePicture } from './types'
import type { GameState, IncidentId, PastimeView } from '@/core'

const WHOLE = 'inset-0 size-full'
/** Above the talk box, beside whoever stands in the middle. */
const FRAMED = 'top-[6%] right-[4%] w-[36.67%]'

/** Incidents that come with a picture. */
const SCENES: Partial<Record<IncidentId, ScenePicture>> = {
  iceberg: {
    url: PICTURES.iceberg.url,
    alt: 'An iceberg beside the ship.',
    place: WHOLE,
    isDaylit: true,
  },
  rogueWave: {
    url: PICTURES.rogueWave.url,
    alt: 'A wave taller than the ship.',
    place: WHOLE,
  },
  unsinkable: {
    url: PICTURES.brochure.url,
    alt: 'A framed brochure: The unsinkable ship, with a star.',
    place: FRAMED,
    makesWay: true,
  },
}

/** The picture that goes with what is being said, if there is one. */
export const sceneFor = ({ dialogue }: GameState): ScenePicture | undefined => {
  if (!dialogue?.incident) return
  const scene = SCENES[dialogue.incident]
  const isLastPage = dialogue.page === dialogue.pages.length - 1
  return scene?.makesWay && isLastPage ? undefined : scene
}

/** How long the player has rested, or how far they are if it is a goal. */
export const timeOf = ({ minutes, goal }: PastimeView) =>
  goal ? `${goal.done} of ${goal.of} min` : `${minutes} min`

/** The color of the hour, to lay under a picture that is multiplied with it. */
export const lightAt = (clock: number) =>
  `#${daylight(clock).toString(16).padStart(6, '0')}`

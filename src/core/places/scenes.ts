import { cabinScenes } from './cabin'
import { crewAreaScenes } from './crew-areas'
import { foodScenes } from './food'
import { medicalScenes } from './medical'
import { openDeckScenes } from './open-deck'
import { peopleScenes } from './people'
import { publicRoomScenes } from './public-rooms'
import type { SceneFn } from '../context'

export const placeScenes: Record<string, SceneFn> = {
  ...cabinScenes,
  ...foodScenes,
  ...openDeckScenes,
  ...medicalScenes,
  ...crewAreaScenes,
  ...publicRoomScenes,
  ...peopleScenes,
}

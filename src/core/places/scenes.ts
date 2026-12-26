import { cabinScenes } from './cabin'
import { crewAreaScenes } from './crew-areas'
import { favorScenes } from './favors'
import { foodScenes } from './food'
import { medicalScenes } from './medical'
import { openDeckScenes } from './open-deck'
import { peopleScenes } from './people'
import { publicRoomScenes } from './public-rooms'
import { shopScenes } from './shop'
import type { SceneFn } from '../context'

export const placeScenes: Record<string, SceneFn> = {
  ...cabinScenes,
  ...foodScenes,
  ...openDeckScenes,
  ...medicalScenes,
  ...crewAreaScenes,
  ...publicRoomScenes,
  ...shopScenes,
  ...peopleScenes,
  ...favorScenes,
}

import { belowScenes } from './below'
import { cabinScenes } from './cabin'
import { crewAreaScenes } from './crew-areas'
import { favorScenes } from './favors'
import { foodScenes } from './food'
import { medicalScenes } from './medical'
import { openDeckScenes } from './open-deck'
import { peopleScenes } from './people'
import { publicRoomScenes } from './public-rooms'
import { shopScenes } from './shop'
import { stairScenes } from './stairs'
import type { SceneFn } from '../context'

export const placeScenes: Record<string, SceneFn> = {
  ...belowScenes,
  ...cabinScenes,
  ...foodScenes,
  ...openDeckScenes,
  ...medicalScenes,
  ...crewAreaScenes,
  ...publicRoomScenes,
  ...shopScenes,
  ...stairScenes,
  ...peopleScenes,
  ...favorScenes,
}

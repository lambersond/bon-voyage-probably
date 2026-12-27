import { belowScenes } from './below'
import { cabinScenes } from './cabin'
import { crewAreaScenes } from './crew-areas'
import { doorScenes } from './doors'
import { errandScenes } from './errands'
import { favorScenes } from './favors'
import { findScenes } from './finds'
import { foodScenes } from './food'
import { lockScenes } from './locks'
import { medicalScenes } from './medical'
import { openDeckScenes } from './open-deck'
import { peopleScenes } from './people'
import { pocketScenes } from './pockets'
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
  ...pocketScenes,
  ...favorScenes,
  ...errandScenes,
  ...doorScenes,
  ...lockScenes,
  ...findScenes,
}

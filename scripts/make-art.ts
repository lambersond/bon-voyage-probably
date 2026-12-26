/**
 * Draws every picture the game uses into public/art, then cuts the page
 * background and the tab icon from them. Run: npm run art
 * All art is original and made here, pixel by pixel. No randomness other than
 * fixed seeds, so the output is the same on every run.
 */
import { drawCharacters, drawSwimmer } from './art/characters/draw-characters'
import { drawIcons } from './art/icons/draw-icons'
import { drawItems } from './art/items/draw-items'
import { drawBrochure } from './art/pictures/draw-brochure'
import { drawIceberg } from './art/pictures/draw-iceberg'
import { drawRogueWave } from './art/pictures/draw-rogue-wave'
import { drawSatisfaction } from './art/pictures/draw-satisfaction'
import { drawTitle } from './art/pictures/draw-title'
import { drawProps } from './art/props/draw-props'
import { cutSiteArt } from './art/site/cut-site-art'
import { drawTiles } from './art/tiles/draw-tiles'

drawTiles()
drawProps()
drawCharacters()
drawSwimmer()
drawIcons()
drawItems()
drawTitle()
drawIceberg()
drawRogueWave()
drawBrochure()
drawSatisfaction()
cutSiteArt()

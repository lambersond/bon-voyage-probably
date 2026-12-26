import { Img } from '../img'
import { newSheet, put, savePng } from '../png'
import { BUBBLE, EMOTE_ART, ICON_ART } from './icon-art'
import { emoteFrame, EMOTES, iconFrame, ICONS, SHEETS } from '@/game/atlas'

export const drawIcons = () => {
  const icons = newSheet(SHEETS.icons)
  for (const name of ICONS)
    put(
      icons,
      SHEETS.icons,
      iconFrame(name),
      new Img(16, 16).art(ICON_ART[name]),
    )
  savePng(icons, SHEETS.icons.url)
  const emotes = newSheet(SHEETS.emotes)
  for (const name of EMOTES) {
    const x = { alert: 6, question: 5, music: 4, sick: 4, star: 4 }[name]
    put(
      emotes,
      SHEETS.emotes,
      emoteFrame(name),
      new Img(16, 16).art(BUBBLE).art(EMOTE_ART[name], x, 2),
    )
  }
  savePng(emotes, SHEETS.emotes.url)
}

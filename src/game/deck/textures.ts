import { PALETTE } from '../atlas'
import { DARK_H, DARK_W } from './constants'
import { torchAlpha } from './darkness'
import type Phaser from 'phaser'

const SIGNS = {
  /** Points right. */
  straight: [
    '......KK...',
    '......KYK..',
    '.KKKKKKYYK.',
    'KYYYYYYYYYK',
    'KOOOOOOOOK.',
    '.KKKKKKOK..',
    '......KK...',
  ],
  /** Points down and right. */
  slanted: [
    '.KK........',
    'KYYK.......',
    'KOYYK...KK.',
    '.KOYYK.KYYK',
    '..KOYYKKYYK',
    '...KOYYYYYK',
    '....KOYYYYK',
    '...KKYYYYYK',
    '..KYYYYYYYK',
    '..KOOOOOOOK',
    '...KKKKKKK.',
  ],
  /** Hangs over the thing the player can use. */
  marker: ['KKKKKKK', 'KYYYYYK', '.KYYYK.', '..KOK..', '...K...'],
  /** Hangs on a locked door. */
  lock: [
    '..KKKK..',
    '.KssssK.',
    '.KsKKsK.',
    'KKKKKKKK',
    'KYYYYYYK',
    'KYYKKYYK',
    'KOOKKOOK',
    'KOOOOOOK',
    'KKKKKKKK',
  ],
  /** Hangs on whatever is out of order. */
  broken: [
    '.....KK.....',
    '....K..K....',
    '...K....K...',
    'KKKKKKKKKKKK',
    'KYYYYYYYYYYK',
    'KYKKYYYYKKYK',
    'KYYKKYYKKYYK',
    'KYYYKKKKYYYK',
    'KYYKKYYKKYYK',
    'KYKKYYYYKKYK',
    'KOOOOOOOOOOK',
    'KKKKKKKKKKKK',
  ],
  /** Lies around someone in the water. */
  ripple: ['..aaaaaaaaaaaa..', 'aaa..........aaa', '..aaaaa..aaaaa..'],
  /** One piece of what covers the rooms that nobody has seen. */
  fog: [
    'KKKKKKKK',
    'KKNKKKKK',
    'KKKKKKKK',
    'KKKKKKKK',
    'KKKKKKKK',
    'KKKKKKNK',
    'KKKKKKKK',
    'KKKKKKKK',
  ],
} as const

const paintSigns = (textures: Phaser.Textures.TextureManager) => {
  for (const [key, rows] of Object.entries(SIGNS)) {
    const texture = textures.createCanvas(key, rows[0].length, rows.length)
    const pen = texture?.getContext()
    if (!pen) continue
    for (const [y, row] of rows.entries()) {
      for (const [x, letter] of [...row].entries()) {
        if (letter === '.') continue
        pen.fillStyle = PALETTE[letter as keyof typeof PALETTE]
        pen.fillRect(x, y, 1, 1)
      }
    }
    texture?.refresh()
  }
}

/** A pool of light, `reach` times the usual size, in a sheet of darkness. */
const paintDarkness = (
  textures: Phaser.Textures.TextureManager,
  key: string,
  reach: number,
) => {
  const texture = textures.createCanvas(key, DARK_W, DARK_H)
  const pen = texture?.getContext()
  if (!texture || !pen) return
  const ink = pen.createImageData(DARK_W, DARK_H)
  for (let y = 0; y < DARK_H; y++) {
    for (let x = 0; x < DARK_W; x++) {
      const distance = Math.hypot(x + 0.5 - DARK_W / 2, y + 0.5 - DARK_H / 2)
      const alpha = torchAlpha(distance / reach, (x + y) % 2 === 0)
      ink.data.set([18, 16, 44, alpha], (y * DARK_W + x) * 4)
    }
  }
  pen.putImageData(ink, 0, 0)
  texture.refresh()
}

/** Makes a texture for each of the SIGNS, and the two called 'dark' and 'glow'. */
export const paintTextures = (textures: Phaser.Textures.TextureManager) => {
  paintSigns(textures)
  paintDarkness(textures, 'dark', 1)
  paintDarkness(textures, 'glow', 1.6)
}

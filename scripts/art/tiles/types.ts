import type { Img } from '../img'

/** Puts a picture into the sheet at this frame. */
export type Place = (frame: number, img: Img) => void

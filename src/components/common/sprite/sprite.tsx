import clsx from 'clsx'
import { frameRect, type Sheet } from '@/game/atlas'

/** One frame of a sprite sheet, drawn with CSS. Always decorative. */
export function Sprite({
  sheet,
  frame,
  scale,
  className,
}: Readonly<{
  sheet: Sheet
  frame: number
  /** Whole number of CSS pixels per art pixel. */
  scale: number
  className?: string
}>) {
  const { x, y, w, h } = frameRect(sheet, frame)
  const rows = Math.ceil(sheet.count / sheet.columns)
  const sheetWidth = sheet.columns * sheet.frameWidth
  const sheetHeight = rows * sheet.frameHeight
  return (
    <span
      aria-hidden
      className={clsx('pixelated inline-block flex-none', className)}
      style={{
        width: w * scale,
        height: h * scale,
        backgroundImage: `url(${sheet.url})`,
        backgroundPosition: `${-x * scale}px ${-y * scale}px`,
        backgroundSize: `${sheetWidth * scale}px ${sheetHeight * scale}px`,
      }}
    />
  )
}

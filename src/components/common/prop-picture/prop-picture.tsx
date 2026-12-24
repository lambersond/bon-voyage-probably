import { Sprite } from '../sprite'
import { propFrame, SHEETS } from '@/game/atlas'
import type { PropKind } from '@/core/types'

export function PropPicture({
  kind,
  variant,
  scale,
  className,
}: Readonly<{
  kind: PropKind
  variant?: number
  scale: number
  className?: string
}>) {
  return (
    <Sprite
      sheet={SHEETS.props}
      frame={propFrame(kind, { variant }).frame}
      scale={scale}
      className={className}
    />
  )
}

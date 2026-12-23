import { Sprite } from '../sprite'
import { charFrame, SHEETS } from '@/game/atlas'
import type { SpriteKind } from '@/core/types'

export function Person({
  sprite,
  scale,
  className,
}: Readonly<{ sprite: SpriteKind; scale: number; className?: string }>) {
  return (
    <Sprite
      sheet={SHEETS.characters}
      frame={charFrame(sprite, 'down')}
      scale={scale}
      className={className}
    />
  )
}

import { Sprite } from '../sprite'
import { charFrame, SHEETS } from '@/game/atlas'
import type { SpriteKind } from '@/core/types'

export function Person({
  sprite,
  scale,
  isZombie = false,
  className,
}: Readonly<{
  sprite: SpriteKind
  scale: number
  isZombie?: boolean
  className?: string
}>) {
  return (
    <Sprite
      sheet={isZombie ? SHEETS.zombies : SHEETS.characters}
      frame={charFrame(sprite, 'down')}
      scale={scale}
      className={className}
    />
  )
}

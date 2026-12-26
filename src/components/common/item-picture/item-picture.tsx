import { Sprite } from '../sprite'
import { itemFrame, SHEETS } from '@/game/atlas'
import type { ItemId } from '@/core/types'

export function ItemPicture({
  id,
  scale,
  className,
}: Readonly<{ id: ItemId; scale: number; className?: string }>) {
  return (
    <Sprite
      sheet={SHEETS.items}
      frame={itemFrame(id)}
      scale={scale}
      className={className}
    />
  )
}

import { Sprite } from '../sprite'
import { iconFrame, SHEETS, type IconName } from '@/game/atlas'

export function Icon({
  name,
  scale = 1,
  className,
}: Readonly<{ name: IconName; scale?: number; className?: string }>) {
  return (
    <Sprite
      sheet={SHEETS.icons}
      frame={iconFrame(name)}
      scale={scale}
      className={className}
    />
  )
}

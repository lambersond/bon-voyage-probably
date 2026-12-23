import { StatChange } from './stat-change'
import { dollars } from './utils'
import { Warning } from './warning'
import { Icon } from '@/components/common/icon'
import type { Change } from './types'

export function Purse({
  money,
  change,
}: Readonly<{ money: number; change?: Change }>) {
  return (
    <span className='relative flex w-full items-center gap-2'>
      <Icon name='money' />
      <span className='pixel-label flex-1 min-[900px]:sr-only'>Money</span>
      {money < 0 && <Warning>In debt</Warning>}
      <span className='pixel-label pt-0.5 text-sun'>{dollars(money)}</span>
      <StatChange key={change?.id} change={change} unit='$' />
    </span>
  )
}

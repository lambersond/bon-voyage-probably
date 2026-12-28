import { Icon } from '../common/icon'
import { HealthGuide } from './health-guide'
import { STANDARD_PACE } from '@/core'
import type { ReactNode } from 'react'

const Key = ({ children }: Readonly<{ children: ReactNode }>) => (
  <kbd className='font-pixel mr-1 inline-block border-2 border-b-4 border-ink bg-white px-1.5 pt-1.5 pb-1 text-[0.625rem] leading-none'>
    {children}
  </kbd>
)

const Row = ({
  keys,
  children,
}: Readonly<{ keys: string[]; children: ReactNode }>) => (
  <li className='flex items-center gap-3'>
    <span className='min-w-36'>
      {keys.map(key => (
        <Key key={key}>{key}</Key>
      ))}
    </span>
    <span>{children}</span>
  </li>
)

export function Help() {
  return (
    <div className='space-y-5'>
      <p>
        You have one day at sea. Finish what you can on your list, stay well,
        and be back in your cabin by midnight.
      </p>
      <ul className='list-disc space-y-1.5 pl-5'>
        <li>
          {STANDARD_PACE} steps take a minute, unless you change &quot;Steps per
          minute&quot; in the menu. Time only moves when you do, and while you
          rest or swim.
        </li>
        <li>
          Rooms are dark until you&apos;ve looked inside. Most crew rooms and
          most cabins are locked. You can always knock, and a bent fork from the
          buffet opens most of them.
        </li>
        <li>
          Stairs lead down to more decks. The higher the number, the deeper you
          are. Guests are allowed down to deck 10. Below that, the crew gets
          suspicious until you&apos;ve done that deck&apos;s errand. The deeper,
          the faster.
        </li>
        <li>
          The Suspicion bar shows what the crew thinks of you. If it fills up,
          they&apos;ll want a word.
        </li>
        <li>
          Stand right behind somebody you&apos;ve met, and you can pick their
          pocket. The button tells you how often it works, and what it costs if
          it doesn&apos;t.
        </li>
        <li>
          Pick a task on your list, and a yellow arrow leads you to it. When a
          countdown starts, it leads you to safety first.
        </li>
        <li>
          You can help people who have lost something or want gifts, and you can
          fix what&apos;s out of order. Look for question marks, yellow signs,
          and bulletin boards. What you need is lying around somewhere, or the
          gift shop has something like it. An exclamation point shows who or
          what comes next.
        </li>
        <li>Starting at 9:00 PM, you can end the day in your own bed.</li>
      </ul>
      <ul className='space-y-2 pointer-coarse:hidden'>
        <Row keys={['W', 'A', 'S', 'D']}>
          Walk and swim. Arrow keys work, too
        </Row>
        <Row keys={['E', 'Enter']}>Talk, use, next page. Space works, too</Row>
        <Row keys={['1', '2', '3']}>Pick an answer</Row>
        <Row keys={['Shift']}>
          Hold to hurry, or to slow down if your walking speed is brisk
        </Row>
        <Row keys={['R']}>
          Wait five minutes. Just one minute at rest or in danger
        </Row>
        <Row keys={['L']}>
          Your list. Pick a task, and an arrow shows the way
        </Row>
        <Row keys={['B']}>Your bag, and what each thing is good for</Row>
        <Row keys={['M']}>Deck map</Row>
        <Row keys={['H']}>How to stay healthy</Row>
        <Row keys={['Esc']}>Menu</Row>
      </ul>
      <p className='hidden pointer-coarse:block'>
        Slide your thumb on the pad to walk or swim. Tap a direction to turn, or
        hold it to walk. Press Use to talk to people and use things. Your list{' '}
        <Icon name='list' className='align-middle' /> and your bag{' '}
        <Icon name='bag' className='align-middle' /> are at the top, or on the
        side of a big screen. Pick a task on your list, and an arrow shows the
        way. The bag says what each thing is good for.
      </p>
      <h2 className='heading border-t-4 border-dashed border-teak pt-5 text-xs sm:text-sm'>
        How to stay healthy
      </h2>
      <HealthGuide />
    </div>
  )
}

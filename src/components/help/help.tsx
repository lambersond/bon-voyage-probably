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
          {STANDARD_PACE} steps take a minute, unless you pick another number in
          the menu. Time only moves when you do, and while you rest or swim.
        </li>
        <li>
          Rooms are dark until you have looked inside. Most crew rooms and most
          cabins are locked, but you can always knock.
        </li>
        <li>
          Suspicion is what the crew thinks of you. If it fills up, they will
          want a word.
        </li>
        <li>
          Pick a task on your list, and a yellow arrow leads you to it. When a
          countdown starts, it leads you to safety first.
        </li>
        <li>From 9:00 PM you can end the day in your own bed.</li>
      </ul>
      <ul className='space-y-2 pointer-coarse:hidden'>
        <Row keys={['W', 'A', 'S', 'D']}>Walk and swim. Or arrow keys</Row>
        <Row keys={['E', 'Enter']}>Talk, use, next page. Or Space</Row>
        <Row keys={['1', '2', '3']}>Pick an answer</Row>
        <Row keys={['Shift']}>Hold to hurry</Row>
        <Row keys={['R']}>Wait five minutes. One in a countdown or at rest</Row>
        <Row keys={['L']}>Your list. Pick a task to be led to it</Row>
        <Row keys={['M']}>Deck map</Row>
        <Row keys={['H']}>How to stay healthy</Row>
        <Row keys={['Esc']}>Menu</Row>
      </ul>
      <p className='hidden pointer-coarse:block'>
        Slide your thumb on the pad to walk or swim. A tap turns you around,
        holding it walks. Press Use to talk to people and use things, and List
        to pick a task and be led to it.
      </p>
      <h2 className='heading border-t-4 border-dashed border-teak pt-5 text-xs sm:text-sm'>
        How to stay healthy
      </h2>
      <HealthGuide />
    </div>
  )
}

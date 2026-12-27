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
          {STANDARD_PACE} steps take a minute, unless you pick another number in
          the menu. Time only moves when you do, and while you rest or swim.
        </li>
        <li>
          Rooms are dark until you have looked inside. Most crew rooms and most
          cabins are locked. You can always knock, and a bent fork from the
          buffet opens most of them.
        </li>
        <li>
          Stairs lead down to more decks. A higher number is further down.
          Guests may go as far as deck 10. Below that, the crew notices you,
          faster on every deck, until you have helped somebody who works there.
        </li>
        <li>
          Suspicion is what the crew thinks of you. If it fills up, they will
          want a word.
        </li>
        <li>
          From right behind somebody you have met, you can reach into their
          pocket. The answer says how often that works, and what it costs if
          not.
        </li>
        <li>
          Pick a task on your list, and a yellow arrow leads you to it. When a
          countdown starts, it leads you to safety first.
        </li>
        <li>
          People lose things, want gifts, and put up with broken chairs. Look
          for question marks, yellow signs and notice boards. What they need is
          lying about somewhere, or something like it is in the gift shop. An
          exclamation mark means that it is in your bag.
        </li>
        <li>From 9:00 PM you can end the day in your own bed.</li>
      </ul>
      <ul className='space-y-2 pointer-coarse:hidden'>
        <Row keys={['W', 'A', 'S', 'D']}>Walk and swim. Or arrow keys</Row>
        <Row keys={['E', 'Enter']}>Talk, use, next page. Or Space</Row>
        <Row keys={['1', '2', '3']}>Pick an answer</Row>
        <Row keys={['Shift']}>Hold to hurry</Row>
        <Row keys={['R']}>Wait five minutes. One at rest or in trouble</Row>
        <Row keys={['L']}>Your list. Pick a task to be led to it</Row>
        <Row keys={['B']}>Your bag, and what each thing is good for</Row>
        <Row keys={['M']}>Deck map</Row>
        <Row keys={['H']}>How to stay healthy</Row>
        <Row keys={['Esc']}>Menu</Row>
      </ul>
      <p className='hidden pointer-coarse:block'>
        Slide your thumb on the pad to walk or swim. A tap turns you around,
        holding it walks. Press Use to talk to people and use things. At the top
        are your list <Icon name='list' className='align-middle' />, where you
        pick a task to be led to it, and your bag{' '}
        <Icon name='bag' className='align-middle' />, which says what each thing
        is good for.
      </p>
      <h2 className='heading border-t-4 border-dashed border-teak pt-5 text-xs sm:text-sm'>
        How to stay healthy
      </h2>
      <HealthGuide />
    </div>
  )
}

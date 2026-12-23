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
          Every step takes a minute. Nothing moves until you do, so take your
          time.
        </li>
        <li>Drink water. The sun and the bar both take it back.</li>
        <li>Wash your hands with soap. The hand gel is mostly for morale.</li>
        <li>
          Suspicion is what the crew thinks of you. If it fills up, they will
          want a word.
        </li>
        <li>
          When a countdown starts, follow the yellow arrow. From 9:00 PM you can
          end the day in your own bed.
        </li>
      </ul>
      <ul className='space-y-2 pointer-coarse:hidden'>
        <Row keys={['W', 'A', 'S', 'D']}>Walk. Arrow keys work too</Row>
        <Row keys={['E', 'Enter']}>Talk, use, next page. Or Space</Row>
        <Row keys={['1', '2', '3']}>Pick an answer</Row>
        <Row keys={['Shift']}>Hold to hurry</Row>
        <Row keys={['R']}>Wait five minutes, or one in a countdown</Row>
        <Row keys={['M']}>Deck map</Row>
        <Row keys={['Esc']}>Menu</Row>
      </ul>
      <p className='hidden pointer-coarse:block'>
        Slide your thumb on the pad to walk. A tap turns you around, holding it
        walks. Press Use to talk to people and use things.
      </p>
    </div>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import clsx from 'clsx'
import { Person } from '@/components/common/person'
import { PropPicture } from '@/components/common/prop-picture'
import { COMPANY, type RunResult } from '@/core'
import { causeName, formatScore, outcomeName } from '@/utils/format'

const HEADLINES = {
  survived: 'You made it',
  died: 'You have checked out',
  abandoned: 'You wandered off',
} as const

/** A made bed, what might have helped, or what has become of the player. */
const Souvenir = ({ outcome, cause }: Readonly<RunResult>) => {
  const className = 'max-[400px]:hidden'
  if (cause === 'satisfied') {
    return <Person sprite='player' scale={3} isZombie className={className} />
  }
  return (
    <PropPicture
      kind={outcome === 'survived' ? 'bed' : 'lifeRing'}
      variant={0}
      scale={2}
      className={className}
    />
  )
}

/** How it ended, and what that was worth. Takes the focus when it appears. */
export function FinalBill({
  shipName,
  result,
  isRanked,
}: Readonly<{ shipName: string; result: RunResult; isRanked: boolean }>) {
  const headline = useRef<HTMLHeadingElement>(null)
  useEffect(() => headline.current?.focus(), [])

  const { outcome, cause, epitaph, breakdown, score } = result
  const lived = outcome === 'survived'

  return (
    <section className='sheet overflow-hidden'>
      <div
        className={clsx(
          'flex items-center gap-4 px-4 py-4 text-white sm:px-7',
          lived ? 'bg-leaf' : 'bg-maroon',
        )}
      >
        <Souvenir {...result} />
        <div>
          <p className='pixel-label text-sun'>
            {outcomeName(outcome)}
            {cause && `: ${causeName(cause)}`}
          </p>
          <h1
            ref={headline}
            tabIndex={-1}
            className='heading mt-1 text-base outline-none sm:text-xl'
          >
            {HEADLINES[outcome]}
          </h1>
        </div>
      </div>
      <div className='px-4 py-5 sm:px-7'>
        <p className='text-lg leading-snug font-semibold sm:text-xl'>
          {epitaph}
        </p>
        <h2 className='pixel-label mt-6 text-slate'>
          Final bill, {shipName}. {COMPANY}
        </h2>
        <dl className='mt-2'>
          {breakdown.map(({ label, points }) => (
            <div key={label} className='flex items-end gap-2 py-1'>
              <dt>{label}</dt>
              <span
                aria-hidden
                className='mb-1.5 flex-1 border-b-4 border-dotted border-teak'
              />
              <dd className='font-bold tabular-nums'>{points || 0}</dd>
            </div>
          ))}
          <div className='tear-x mt-3 flex items-center justify-between pt-4'>
            <dt className='heading text-sm'>
              {isRanked ? 'Score' : 'Score, not ranked'}
            </dt>
            <dd className='font-pixel text-xl text-maroon sm:text-3xl'>
              {formatScore(score)}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

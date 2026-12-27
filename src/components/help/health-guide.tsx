import { Icon } from '../common/icon'
import {
  BANDAGE_BELOW,
  CLEAN_MINUTES,
  FEE_MINUTES,
  FEES,
  formatClock,
  gains,
  ILL_MINUTES,
  MINUTES_TO_HEAL,
  NOROVIRUS_HURTS,
  NOTICED_EVERY,
  REMEDIES,
  SLOWER,
  SUN,
  WATER,
} from '@/core'
import type { IconName } from '@/game/atlas'
import type { ReactNode } from 'react'

const { awake, resting } = MINUTES_TO_HEAL

const CURES = [
  ['Water fountain', REMEDIES.fountain],
  ['Any tap', REMEDIES.tap],
  ['Water at the bar', REMEDIES.barWater],
  ['Bread at the buffet', REMEDIES.bread],
  ['Melon at the buffet', REMEDIES.melon],
  ['Nap in your cabin', REMEDIES.nap],
  [`Medic, below ${BANDAGE_BELOW} health`, REMEDIES.bandage],
  ['Medic, when you are ill', REMEDIES.treatment],
] as const

const Part = ({
  icon,
  title,
  children,
}: Readonly<{ icon: IconName; title: string; children: ReactNode }>) => (
  <section>
    <h3 className='mb-2 flex items-center gap-2 font-bold'>
      <span className='flex bg-ink p-1'>
        <Icon name={icon} />
      </span>
      {title}
    </h3>
    <ul className='list-disc space-y-1.5 pl-5'>{children}</ul>
  </section>
)

/** What the rules do to a body, with the numbers they use. */
export function HealthGuide() {
  return (
    <div className='space-y-5'>
      <Part icon='hydration' title='Drink before you are thirsty'>
        <li>
          Water goes down all day. On the open deck and by the pool it goes
          twice as fast from {formatClock(SUN.from)} to {formatClock(SUN.to)}.
        </li>
        <li>
          With {WATER.heals} or more you heal by yourself. Below {WATER.harms}{' '}
          you lose health, and at 0 you lose it fast.
        </li>
        <li>
          There is a fountain by the pool. The map shows the others once you
          have found them.
        </li>
      </Part>
      <Part icon='health' title='Rest to get well'>
        <li>
          Lean on a railing, swim, sit down or lie on a deck chair. You heal 1
          point in {resting} minutes that way, and 1 in {awake} on your feet.
        </li>
        <li>
          A minute goes by every second while you rest, until you get up, or out
          of the pool.
        </li>
      </Part>
      <Part icon='outbreak' title='Keep the germs off'>
        <li>
          Corridors and other shared rooms leave germs on your hands. When they
          feel busy, find some soap.
        </li>
        <li>
          Wash your hands before you eat, too. Soap keeps most germs off for{' '}
          {CLEAN_MINUTES} minutes. The hand gel is mostly for morale.
        </li>
        <li>
          Norovirus takes {ILL_MINUTES.norovirus / 60} hours to pass, and 1
          health every {NOROVIRUS_HURTS} minutes. A nap in your cabin makes it
          an hour shorter, and the medic halves what is left.
        </li>
        <li>
          Food poisoning takes {ILL_MINUTES.foodPoisoning} minutes, unless the
          medic ends it. Both dry you out, and not even rest heals you until
          they are over.
        </li>
      </Part>
      <Part icon='suspicion' title='Stay out of the file'>
        <li>
          Suspicion is what the crew thinks of you. Guests may go down to deck
          10. On deck 11 it grows by 1 every {NOTICED_EVERY} minutes, and on
          each deck below that twice as fast. At one step a minute it takes
          twice as long.
        </li>
        <li>
          Each of these decks has an errand for you. Run it, and nobody there
          minds you for the rest of the day. A visitor sticker halves it on all
          of them, and so does a boiler suit. Nobody notices you in the dark, or
          in the laundry.
        </li>
        <li>
          A bent fork opens locks, but a mistake is loud. From right behind
          somebody you have met, you can reach into their pocket. The answer
          says how often that works, and what it costs to be caught.
        </li>
        <li>
          Tips and favors bring it down, and Guest Relations corrects your file
          once a day. Where guests may be, it goes down by itself, slowly.
        </li>
        <li>
          With 50 or more at midnight you have to be in your cabin. At 100,
          somebody comes for you.
        </li>
      </Part>
      <Part icon='suspicion' title='Do not get too satisfied'>
        <li>
          Some afternoons, the shrimp turns guests into zombies. They take one
          step for every {SLOWER} of yours. When one leans in, step away, or it
          bites.
        </li>
        <li>
          Once you are bitten, the others let you through, and you have at least{' '}
          {FEE_MINUTES} minutes to pay for something. A drink, a tip or the
          medic: it is the bill that helps.
        </li>
        <li>
          The bar prints everybody&apos;s final bill for ${FEES.printing}. Hand
          one over, and you have an angry guest again.
        </li>
        <li>
          Zombies have nothing to complain about. They stay out of your cabin,
          the shop, the bridge, the pool and Guest Relations, and never take the
          stairs. They also leave you alone during a meal, a show or a nap, but
          not on a deck chair.
        </li>
      </Part>
      <table className='w-full text-left text-sm'>
        <caption className='mb-2 text-left text-base font-bold'>
          What does you good
        </caption>
        <tbody>
          {CURES.map(([what, remedy]) => (
            <tr key={what} className='border-t-2 border-teak align-top'>
              <th scope='row' className='py-1.5 pr-3 font-semibold'>
                {what}
              </th>
              <td className='py-1.5'>{gains(remedy)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

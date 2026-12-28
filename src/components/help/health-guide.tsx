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
  [`Doctor, below ${BANDAGE_BELOW} health`, REMEDIES.bandage],
  ["Doctor, when you're sick", REMEDIES.treatment],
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
      <Part icon='hydration' title="Drink before you're thirsty">
        <li>
          Your water goes down all day. On the open deck and by the pool, it
          goes down twice as fast from {formatClock(SUN.from)} to{' '}
          {formatClock(SUN.to)}.
        </li>
        <li>
          With {WATER.heals} or more, your health comes back by itself. Below{' '}
          {WATER.harms} you lose health, and at 0 you lose it fast.
        </li>
        <li>
          There&apos;s a fountain by the pool. The map shows the others once
          you&apos;ve found them.
        </li>
      </Part>
      <Part icon='health' title='Rest to get well'>
        <li>
          Lean on a railing, swim, sit down, or lie on a deck chair. That heals
          1 point every {resting} minutes. On your feet, it&apos;s 1 every{' '}
          {awake} minutes.
        </li>
        <li>
          While you rest, a minute goes by every second, until you get up or
          climb out of the pool.
        </li>
      </Part>
      <Part icon='outbreak' title='Keep the germs off'>
        <li>
          Corridors and other shared rooms leave germs on your hands. When you
          get a warning, find some soap.
        </li>
        <li>
          Wash your hands before you eat, too. Soap keeps most germs off for{' '}
          {CLEAN_MINUTES} minutes. The hand sanitizer mostly doesn&apos;t work
          on the stomach bug.
        </li>
        <li>
          Norovirus lasts {ILL_MINUTES.norovirus / 60} hours and costs you 1
          health every {NOROVIRUS_HURTS} minutes. A nap in your cabin makes it
          an hour shorter, and the doctor cuts what&apos;s left in half.
        </li>
        <li>
          Food poisoning lasts {ILL_MINUTES.foodPoisoning} minutes, unless the
          doctor ends it sooner. Both illnesses dry you out, and until
          they&apos;re over, your health won&apos;t come back by itself, not
          even at rest.
        </li>
      </Part>
      <Part icon='suspicion' title="Stay out of the crew's files">
        <li>
          The Suspicion bar shows how little the crew trusts you. Guests are
          allowed down to deck 10. On deck 11, suspicion grows by 1 every{' '}
          {NOTICED_EVERY} minutes, and each deck below doubles the speed. With
          &quot;Steps per minute&quot; set to 1, it grows half as fast, because
          every walk takes twice as long.
        </li>
        <li>
          Each of these decks has an errand for you. Run it, and the crew there
          leaves you alone for the rest of the day. A visitor sticker makes
          suspicion grow half as fast, and so does a crew jumpsuit. Nobody
          notices you in the dark, or in the laundry.
        </li>
        <li>
          A bent fork opens locks, but a mistake is loud and can raise
          suspicion. From right behind somebody you&apos;ve met, you can pick
          their pocket. The button tells you how often it works, and what it
          costs to get caught.
        </li>
        <li>
          Tips bring suspicion down. So do favors, if you don&apos;t take the
          money. Guest Relations will correct your file, but only once. Where
          guests are allowed, suspicion slowly goes down by itself.
        </li>
        <li>
          With 50 or more suspicion at midnight, you&apos;d better be in your
          cabin. At 100, somebody comes for you.
        </li>
      </Part>
      <Part icon='suspicion' title="Don't get bitten">
        <li>
          Some afternoons, the shrimp turns guests into zombies. They take one
          step for every {SLOWER} of yours. When one leans in, step away, or it
          bites.
        </li>
        <li>
          Once you&apos;re bitten, the others let you through. You have at least{' '}
          {FEE_MINUTES} minutes to pay for something, or you turn into one of
          them. A drink, a tip or the doctor: paying is the cure.
        </li>
        <li>
          For ${FEES.printing}, the bar prints everybody&apos;s final bill. Hand
          a zombie theirs, and you get a normal, angry guest back.
        </li>
        <li>
          Zombies never complain, so the crew calls them &quot;satisfied
          guests.&quot; They stay out of your cabin, the shop, the bridge, the
          pool and Guest Relations, and never take the stairs. They leave you
          alone during a meal, a show or a nap, but not on a deck chair.
        </li>
      </Part>
      <table className='w-full text-left text-sm'>
        <caption className='mb-2 text-left text-base font-bold'>
          What&apos;s good for you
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

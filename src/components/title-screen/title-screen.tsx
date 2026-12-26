import { ClientOnly } from '../common/client-only'
import { TitleMenu } from './title-menu'
import { PICTURES } from '@/game/atlas'
import type { ReactNode } from 'react'

/** The picture and the name of the game, over the menu. */
export function TitleScreen({
  children = <TitleMenu />,
}: Readonly<{ children?: ReactNode }>) {
  const { url, width, height } = PICTURES.title
  return (
    <div className='title-page'>
      {/* eslint-disable-next-line @next/next/no-img-element -- next/image blurs pixel art */}
      <img
        src={url}
        width={width}
        height={height}
        alt='A white cruise ship sails past a setting sun. A shark follows.'
        className='title-art pixelated'
      />
      <main className='title-content'>
        <h1 className='flex flex-col items-end'>
          <span className='logo block text-[clamp(1.6rem,min(8.2vw,9dvh),4rem)]'>
            Bon Voyage,
          </span>
          <span className='logo-tag mt-3 mr-2 text-[clamp(0.9rem,min(4vw,4dvh),1.6rem)]'>
            Probably
          </span>
        </h1>
        <div className='title-menu'>
          <ClientOnly>{children}</ClientOnly>
        </div>
      </main>
    </div>
  )
}

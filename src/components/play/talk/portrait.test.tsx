import { render } from '@testing-library/react'
import { Portrait } from './portrait'
import {
  GUEST_RELATIONS,
  NOTICE_BOARD,
  SHIP_SPEAKERS,
  TOWEL_ANIMAL,
  TWO_OF_THE_CREW,
} from '@/core'
import { propFrame, SHEETS } from '@/game/atlas'
import { newSession } from '@/test-utils/client/sessions'

const { ship } = newSession().getState()

const setUp = (speaker?: string) => {
  const { container } = render(<Portrait speaker={speaker} ship={ship} />)
  const drawn = [...container.querySelectorAll<HTMLElement>('.pixelated')]
  return { container, first: drawn[0] }
}

/** The part of the sheet that is shown. */
const pictureOf = (speaker?: string) => {
  const { first } = setUp(speaker)
  return `${first?.style.backgroundImage} ${first?.style.backgroundPosition}`
}

describe('components/play/talk/portrait', () => {
  it('should draw the ship speakers as a megaphone', () => {
    const { container } = setUp(SHIP_SPEAKERS)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it.each([
    [NOTICE_BOARD, 'noticeBoard'],
    [TOWEL_ANIMAL, 'towelAnimal'],
  ] as const)('should draw %s as the thing it is', (speaker, kind) => {
    const { frame } = propFrame(kind, {})
    const { columns, frameWidth, url } = SHEETS.props
    const picture = pictureOf(speaker)
    expect(picture).toContain(url)
    expect(picture).toContain(`${-(frame % columns) * frameWidth * 3}px`)
  })

  it('should put crew in uniform and hide strangers', () => {
    const relations = setUp(GUEST_RELATIONS).first
    expect(pictureOf(TWO_OF_THE_CREW)).toBe(pictureOf(GUEST_RELATIONS))
    expect(relations).not.toHaveClass('brightness-0')
    expect(setUp('Someone with a camera').first).toHaveClass('brightness-0')
  })

  it('should show people on the map as they look there', () => {
    const [npc] = ship.npcs
    expect(setUp(npc!.name).first).not.toHaveClass('brightness-0')
    expect(pictureOf()).not.toBe(pictureOf(npc!.name))
  })
})

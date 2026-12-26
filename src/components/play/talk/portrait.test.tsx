import { render } from '@testing-library/react'
import { Portrait } from './portrait'
import {
  GUEST_RELATIONS,
  ITEMS,
  NOTICE_BOARD,
  SHIP_SPEAKERS,
  TOWEL_ANIMAL,
  TWO_OF_THE_CREW,
  type GameState,
} from '@/core'
import { propFrame, SHEETS } from '@/game/atlas'
import { newSession } from '@/test-utils/client/sessions'

const state = newSession().getState()
const [npc] = state.ship.npcs

const setUp = (speaker?: string, changes: Partial<GameState> = {}) => {
  const { container } = render(
    <Portrait speaker={speaker} state={{ ...state, ...changes }} />,
  )
  const drawn = [...container.querySelectorAll<HTMLElement>('.pixelated')]
  return { container, first: drawn[0] }
}

/** The part of the sheet that is shown. */
const pictureOf = (speaker?: string, changes?: Partial<GameState>) => {
  const { first } = setUp(speaker, changes)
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

  it('should show what the player has found', () => {
    expect(pictureOf(ITEMS.jacket.name)).toContain(SHEETS.items.url)
  })

  it('should put crew in uniform and hide strangers', () => {
    const relations = setUp(GUEST_RELATIONS).first
    expect(pictureOf(TWO_OF_THE_CREW)).toBe(pictureOf(GUEST_RELATIONS))
    expect(relations).not.toHaveClass('brightness-0')
    expect(setUp('Someone with a camera').first).toHaveClass('brightness-0')
  })

  it('should show people on the map as they look there', () => {
    expect(setUp(npc!.name).first).not.toHaveClass('brightness-0')
    expect(pictureOf()).not.toBe(pictureOf(npc!.name))
  })

  it('should show who is satisfied, or about to be', () => {
    const { url } = SHEETS.zombies
    const npcs = [{ ...npc!, undead: 'roaming' as const }]
    expect(pictureOf(npc!.name, { ship: { ...state.ship, npcs } })).toContain(
      url,
    )
    expect(pictureOf(undefined, { conditions: ['bitten'] })).toContain(url)
    expect(pictureOf()).not.toContain(url)
  })
})

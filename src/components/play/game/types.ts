export type PanelName = 'pause' | 'map' | 'goals' | 'help' | 'health'

export interface ScenePicture {
  url: string
  alt: string
  place: string
  /** Drawn at noon, so it takes the color of the hour like the open deck. */
  isDaylit?: boolean
  /** Gone on the last page, when someone behind it starts to talk. */
  makesWay?: boolean
}

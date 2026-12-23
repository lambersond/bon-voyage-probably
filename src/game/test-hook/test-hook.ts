import { getVoyage, startLocalVoyage } from '../voyage'

const session = () => {
  const voyage = getVoyage()
  return voyage.status === 'playing' || voyage.status === 'ended'
    ? voyage.session
    : undefined
}

export const installTestHook = () => {
  globalThis.__game = {
    ...globalThis.__game,
    status: () => getVoyage().status,
    state: () => session()?.getState(),
    actions: () => session()?.actions ?? [],
    start: startLocalVoyage,
    act: (...actions) => {
      for (const action of actions) session()?.dispatch(action)
    },
  }
}

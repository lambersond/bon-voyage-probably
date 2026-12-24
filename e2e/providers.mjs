/*
 * Loaded into the server by server.ts. Makes it ask our stand-in where it would
 * ask Google and Discord who has signed in.
 */
import { tsImport } from 'tsx/esm/api'

const { answerAsProvider } = await tsImport(
  '../src/test-utils/server/providers.ts',
  import.meta.url,
)

globalThis.fetch = answerAsProvider

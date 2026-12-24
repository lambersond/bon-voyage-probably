/** Changes environment variables until restoreAllMocks. */
export const setEnv = (values: Record<string, string | undefined>) =>
  jest.replaceProperty(process, 'env', {
    ...process.env,
    ...values,
  } as NodeJS.ProcessEnv)

/** Production, with none of our settings filled in. */
export const setProductionEnv = () =>
  setEnv({
    NODE_ENV: 'production',
    BETTER_AUTH_SECRET: undefined,
    BETTER_AUTH_URL: undefined,
    DATABASE_URL: undefined,
    DATABASE_URL_POOLED: undefined,
  })

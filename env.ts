import { z } from 'zod'

/** Read once at load: a missing variable fails the server's start with its name. */
export const env = z
  .object({
    DATABASE_URL: z.url(),
    ABLY_API_KEY: z.string().regex(/^[^:]+:[^:]+$/, 'an Ably key looks like appId.keyId:secret'),
    CRON_SECRET: z.string().min(16),
  })
  .parse(process.env)

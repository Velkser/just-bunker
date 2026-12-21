import { createHttpClient } from '@ably/pubsub-server'
import { env } from '../env.ts'

export const ably = createHttpClient({ key: env.ABLY_API_KEY })

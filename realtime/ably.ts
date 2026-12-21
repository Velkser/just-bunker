import Ably from 'ably'
import { env } from '../env.ts'

export const ably = new Ably.Rest({ key: env.ABLY_API_KEY })

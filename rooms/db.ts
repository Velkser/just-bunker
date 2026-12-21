import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { env } from '../env.ts'
import { roomsTable, seatsTable } from './roomsTable.ts'

export const db = drizzle(postgres(env.DATABASE_URL, { max: 1, prepare: false }), { schema: { roomsTable, seatsTable } })

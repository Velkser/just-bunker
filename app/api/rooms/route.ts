import { z } from 'zod'
import { LOCALES } from '../../../i18n/locales.ts'
import { createRoom } from '../../../rooms/createRoom.ts'
import { respond } from '../../../rooms/respond.ts'

const Body = z.object({ locale: z.enum(LOCALES) })

export async function POST(request: Request) {
  return respond(async () => {
    const { locale } = Body.parse(await request.json())
    return Response.json({ code: await createRoom(locale) })
  })
}

import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const { version } = await readJson(event, z.object({ version: z.int().min(1).max(2_147_483_646) }))
  const result = await db().rabDraft.updateMany({
    where: { id, creatorId, version, status: 'APPROVED' },
    data: { status: 'REVISION', version: { increment: 1 } },
  })
  if (!result.count) throw createError({ statusCode: 409, message: 'RAB tidak tersedia untuk direvisi.' })
  return sendNoContent(event)
})

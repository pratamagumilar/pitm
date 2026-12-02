import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const { version } = await readJson(event, z.object({ version: z.int().positive() }))

  const result = await db().rabDraft.deleteMany({ where: { id, creatorId, version, status: 'DRAFT' } })
  if (!result.count) {
    const existing = await db().rabDraft.findUnique({ where: { id, creatorId }, select: { id: true } })
    if (existing) throw createError({ statusCode: 409, message: 'Draf sudah berubah. Muat ulang daftar sebelum menghapusnya.' })
    throw createError({ statusCode: 404, message: 'Draf tidak ditemukan.' })
  }

  return sendNoContent(event)
})

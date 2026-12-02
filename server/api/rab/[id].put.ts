import { z } from 'zod'
import { rabDraftSchema } from '#shared/rab'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const { version, draft } = await readJson(event, z.object({ version: z.int().min(1).max(2_147_483_646), draft: rabDraftSchema }))
  const { items, works, ...values } = rabValues(draft)

  return db().$transaction(async (tx) => {
    const result = await tx.rabDraft.updateMany({
      where: { id, creatorId, version, status: { in: ['DRAFT', 'REJECTED', 'REVISION'] } },
      data: { ...values, version: { increment: 1 } },
    })
    if (result.count === 0) {
      const exists = await tx.rabDraft.findUnique({ where: { id, creatorId }, select: { id: true } })
      if (!exists) throw createError({ statusCode: 404, message: 'Draf tidak ditemukan.' })
      throw createError({ statusCode: 409, message: 'Draf sudah diubah di tempat lain. Buka ulang draf sebelum menyimpan lagi.' })
    }

    // ponytail: replace draft-only rows atomically; add per-row edits when item history is needed.
    await tx.rabItem.deleteMany({ where: { draftId: id } })
    await tx.rabWork.deleteMany({ where: { draftId: id } })
    if (works.length) await tx.rabWork.createMany({ data: works.map(work => ({ ...work, draftId: id })) })
    if (items.length) await tx.rabItem.createMany({ data: items.map(item => ({ ...item, draftId: id })) })
    return { id, version: version + 1 }
  })
})

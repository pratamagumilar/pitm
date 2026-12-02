import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const { version } = await readJson(event, z.object({ version: z.int().min(1).max(2_147_483_646) }))

  await db().$transaction(async (tx) => {
    const result = await tx.rabDraft.updateMany({
      where: { id, creatorId, version, status: { in: ['DRAFT', 'REJECTED', 'REVISION'] } },
      data: { status: 'ON_REVIEW', version: { increment: 1 } },
    })
    if (!result.count) {
      const existing = await tx.rabDraft.findUnique({ where: { id, creatorId }, select: { id: true } })
      if (!existing) throw createError({ statusCode: 404, message: 'RAB tidak ditemukan.' })
      throw createError({ statusCode: 409, message: 'RAB sudah berubah atau tidak dapat diajukan.' })
    }

    const record = await tx.rabDraft.findUniqueOrThrow({ where: { id }, select: draftDetail })
    const { lastDecision, ...snapshot } = serializeRabDraft(record)
    await tx.rabSubmission.create({ data: { draftId: id, version: record.version, snapshot } })
  })

  return sendNoContent(event)
})

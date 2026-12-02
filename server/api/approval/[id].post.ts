import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const reviewerId = await requireReviewer(event)
  const id = rabId(event)
  const { version, decision, reason } = await readJson(event, z.object({
    version: z.int().min(1).max(2_147_483_647),
    decision: z.enum(['APPROVED', 'REJECTED']),
    reason: z.string().trim().max(2000).optional(),
  }))

  await db().$transaction(async (tx) => {
    const changed = await tx.rabDraft.updateMany({
      where: { id, version, status: 'ON_REVIEW' },
      data: { status: decision },
    })
    if (!changed.count) throw createError({ statusCode: 409, message: 'Pengajuan sudah berubah atau sudah diputuskan.' })

    await tx.rabSubmission.update({
      where: { draftId_version: { draftId: id, version }, decision: null },
      data: { decision, reviewerId, decidedAt: new Date(), reason: decision === 'REJECTED' ? reason || null : null },
    })
  })

  return sendNoContent(event)
})

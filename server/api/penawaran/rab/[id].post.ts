import { offerContentSchema } from '#shared/offer'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const draftId = rabId(event)
  const { id, version, rabVersion, replacesId, content } = await readJson(event, offerSaveSchema)

  return db().$transaction(async (tx) => {
    if (!await lockApprovedRab(tx, draftId, creatorId, rabVersion)) throw offerVersionConflict()
    const submission = await tx.rabSubmission.findUnique({ where: { draftId_version: { draftId, version: rabVersion }, decision: 'APPROVED' }, select: { version: true } })
    if (!submission) throw offerVersionConflict()

    if (version === 0) {
      if (replacesId && !await tx.offer.findFirst({ where: { id: replacesId, draftId, rabVersion, issuedAt: { not: null } }, select: { id: true } })) {
        throw createError({ statusCode: 400, message: 'Surat yang dikoreksi harus berasal dari versi RAB yang sama.' })
      }
      const existing = await tx.offer.findUnique({ where: { id }, select: { draftId: true, rabVersion: true, version: true, replacesId: true, content: true, issuedAt: true } })
      if (!existing) return tx.offer.create({ data: { id, draftId, rabVersion, creatorId, replacesId, content }, select: { id: true, version: true } })
      const previous = offerContentSchema.safeParse(existing.content)
      if (existing.draftId === draftId && existing.rabVersion === rabVersion && existing.replacesId === (replacesId ?? null)
        && existing.version === 1 && !existing.issuedAt && previous.success && JSON.stringify(previous.data) === JSON.stringify(content)) return { id, version: 1 }
      throw offerVersionConflict()
    }

    const result = await tx.offer.updateMany({ where: { id, draftId, rabVersion, version, issuedAt: null }, data: { content, version: { increment: 1 } } })
    if (!result.count) throw offerVersionConflict()
    return { id, version: version + 1 }
  })
})

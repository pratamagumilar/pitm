export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const requested = parseOfferPage(event)
  return db().$transaction(async (tx) => {
    const rab = await tx.rabDraft.findUnique({ where: { id, creatorId }, select: { id: true, title: true, status: true, version: true } })
    if (!rab) throw createError({ statusCode: 404, message: 'RAB tidak ditemukan.' })
    const where = { draftId: id }
    const count = await tx.offer.count({ where })
    const totalPages = Math.max(1, Math.ceil(count / 10))
    const page = Math.min(requested, totalPages)
    const offers = await tx.offer.findMany({
      where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (page - 1) * 10, take: 10,
      select: { id: true, rabVersion: true, issuedAt: true, number: true, replacesId: true },
    })
    return { rab, offers, page, totalPages }
  }, { isolationLevel: 'RepeatableRead' })
})

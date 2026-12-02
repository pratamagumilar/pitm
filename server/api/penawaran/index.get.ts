export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const requested = parseOfferPage(event)
  const where = { creatorId, OR: [{ status: 'APPROVED' as const }, { submissions: { some: { offers: { some: {} } } } }] }
  return db().$transaction(async (tx) => {
    const count = await tx.rabDraft.count({ where })
    const totalPages = Math.max(1, Math.ceil(count / 10))
    const page = Math.min(requested, totalPages)
    const entries = await tx.rabDraft.findMany({
      where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (page - 1) * 10, take: 10,
      select: { ...draftSummary, location: true, status: true },
    })
    return { entries, page, totalPages }
  }, { isolationLevel: 'RepeatableRead' })
})

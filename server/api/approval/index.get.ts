import { z } from 'zod'

export default defineEventHandler(async (event) => {
  await requireReviewer(event)
  const query = z.object({ page: z.string().regex(/^[1-9]\d{0,8}$/).optional() }).safeParse(getQuery(event))
  if (!query.success) throw createError({ statusCode: 400, message: 'Halaman persetujuan tidak valid.' })
  const pageSize = 10
  const where = { decision: null }

  return db().$transaction(async (tx) => {
    const total = await tx.rabSubmission.count({ where })
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(Number(query.data.page ?? 1), totalPages)
    const entries = await tx.rabSubmission.findMany({
      where,
      orderBy: [{ submittedAt: 'asc' }, { draftId: 'asc' }, { version: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { draftId: true, submittedAt: true, draft: { select: { title: true, location: true, creator: { select: { name: true } } } } },
    })
    return { entries, page, totalPages }
  }, { isolationLevel: 'RepeatableRead' })
})

import { z } from 'zod'

const pageSize = 10

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const query = z.object({ page: z.string().regex(/^[1-9]\d{0,8}$/).optional() }).safeParse(getQuery(event))
  if (!query.success) throw createError({ statusCode: 400, message: 'Halaman draf tidak valid.' })

  const requestedPage = Number(query.data.page ?? 1)
  const where = { creatorId }

  // ponytail: numbered pages use offset pagination; revisit if counts or deep pages become slow.
  return db().$transaction(async (tx) => {
    const total = await tx.rabDraft.count({ where })
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(requestedPage, totalPages)
    const offset = (page - 1) * pageSize
    const entries = await tx.rabDraft.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: offset,
      take: pageSize,
      select: { ...draftSummary, version: true, status: true },
    })
    return { entries, page, totalPages, total, offset }
  }, { isolationLevel: 'RepeatableRead' })
})

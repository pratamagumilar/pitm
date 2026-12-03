import { z } from 'zod'
import { rabDraftSchema } from '#shared/rab'
import { Prisma } from '../../../generated/prisma/client'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const { id, draft } = await readJson(event, z.object({ id: z.uuid(), draft: rabDraftSchema }))
  const { items, works, ...values } = rabValues(draft)

  try {
    await db().$transaction(async (tx) => {
      await tx.rabDraft.create({ data: { id, creatorId, ...values } })
      if (works.length) await tx.rabWork.createMany({ data: works.map(work => ({ ...work, draftId: id })) })
      if (items.length) await tx.rabItem.createMany({ data: items.map(item => ({ ...item, draftId: id })) })
    })
    setResponseStatus(event, 201)
    return { id }
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error
    const existing = await readRabDraft(id, creatorId)
    if (existing && existing.title === values.title && existing.notes === values.notes
      && existing.location === values.location && existing.ppn?.toFixed() === values.ppn?.toFixed() && existing.works.length === works.length
      && works.every((work, index) => existing.works[index]?.code === work.code)
      && existing.items.length === items.length && items.every((item, index) => {
        const saved = existing.items[index]
      return saved && item.name === saved.name && item.unit === saved.unit && item.remark === saved.remark
          && item.kind === saved.kind && item.workPosition === saved.workPosition && item.code === saved.code
          && item.quantity?.toFixed() === saved.quantity?.toFixed()
          && item.unitPrice?.toFixed() === saved.unitPrice?.toFixed()
      })) return { id }

    throw createError({ statusCode: 409, message: 'Draf sudah tersimpan dengan isi yang berbeda.' })
  }
})

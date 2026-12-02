import { z } from 'zod'
import { initialOffer } from '#shared/offer'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const draftId = rabId(event)
  const query = z.object({ version: z.coerce.number().int().min(1).max(2_147_483_647), koreksi: z.uuid().optional() }).safeParse(getQuery(event))
  if (!query.success) throw createError({ statusCode: 400, message: 'Versi pratinjau tidak valid.' })

  const { version, koreksi } = query.data
  const where = { draftId, version, decision: 'APPROVED' as const, draft: { creatorId } }
  if (koreksi) {
    const offer = await db().offer.findFirst({ where: { id: koreksi, submission: where, issuedAt: { not: null } },
      select: { content: true, submission: { select: { snapshot: true } } },
    })
    if (!offer) throw createError({ statusCode: 404, message: 'Surat sumber tidak ditemukan.' })
    return sendOfferPreview(event, offer.content, offer.submission.snapshot)
  }

  const submission = await db().rabSubmission.findFirst({ where: { ...where, draft: { creatorId, status: 'APPROVED', version } }, select: { snapshot: true } })
  if (!submission) throw createError({ statusCode: 404, message: 'RAB yang disetujui tidak ditemukan.' })
  return sendOfferPreview(event, initialOffer, submission.snapshot)
})

import { z } from 'zod'
import { offerNumber, offerContentSchema } from '#shared/offer'

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const id = rabId(event)
  const { version } = await readJson(event, z.object({ version: z.int().positive().max(2_147_483_647) }))
  const where = ownedOffer(id, creatorId)
  const select = { ...offerSummary, draftId: true, submission: { select: { decision: true, snapshot: true } } } as const
  const draft = await db().offer.findFirst({ where, select })
  if (!draft) throw createError({ statusCode: 404, message: 'Penawaran tidak ditemukan.' })
  if (draft.version !== version) throw offerVersionConflict()
  if (draft.issuedAt) return { number: draft.number }
  const content = offerContentSchema.parse(draft.content)
  if (!content.recipient || !content.address || !content.signer) {
    throw createError({ statusCode: 422, message: 'Lengkapi penerima, alamat, dan nama penandatangan sebelum menerbitkan.' })
  }

  try {
    const browser = await offerBrowser()
    return await db().$transaction(async (tx) => {
      const locked = await lockApprovedRab(tx, draft.draftId, creatorId, draft.rabVersion)
      const current = await tx.offer.findFirst({ where, select })
      if (!current || current.version !== version) throw offerVersionConflict()
      if (current.issuedAt) return { number: current.number }
      if (!locked || current.submission.decision !== 'APPROVED') throw offerVersionConflict()

      const { last } = await tx.offerSequence.update({ where: { id: 1 }, data: { last: { increment: 1 } } })
      const issuedAt = new Date()
      const number = offerNumber(last, issuedAt)
      const pdf = await renderOfferPdf(browser, await renderOffer(current.content, current.submission.snapshot, number, issuedAt))
      await tx.offer.update({ where: { id }, data: { issuedAt, number, pdf } })
      return { number }
    }, { timeout: 25_000 })
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error && error.statusCode === 409) throw error
    throw createError({ statusCode: 503, message: 'PDF belum dapat diterbitkan. Draf tetap tersimpan; coba lagi.', cause: error })
  }
})

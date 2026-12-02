export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const offer = await db().offer.findFirst({ where: { ...ownedOffer(rabId(event), creatorId), issuedAt: null }, select: {
    content: true, submission: { select: { snapshot: true } },
  } })
  if (!offer) throw createError({ statusCode: 404, message: 'Penawaran tidak ditemukan.' })
  return sendOfferPreview(event, offer.content, offer.submission.snapshot)
})

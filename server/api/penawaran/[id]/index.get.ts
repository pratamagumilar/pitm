export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const offer = await db().offer.findFirst({ where: ownedOffer(rabId(event), creatorId), select: {
    ...offerSummary, draftId: true, replacesId: true,
    submission: { select: { draft: { select: { title: true, status: true, version: true, location: true } } } },
  } })
  if (!offer) throw createError({ statusCode: 404, message: 'Penawaran tidak ditemukan.' })
  return offer
})

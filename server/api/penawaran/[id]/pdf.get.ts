export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const offer = await db().offer.findFirst({ where: { ...ownedOffer(rabId(event), creatorId), issuedAt: { not: null } }, select: { number: true, pdf: true } })
  if (!offer?.pdf || !offer.number) throw createError({ statusCode: 404, message: 'PDF penawaran tidak ditemukan.' })
  const disposition = getQuery(event).download === '1' ? 'attachment' : 'inline'
  const filename = offer.number.replace(/[^a-z0-9-]+/gi, '-')
  setResponseHeaders(event, { 'Content-Type': 'application/pdf', 'Content-Disposition': `${disposition}; filename="${filename}.pdf"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })
  return Buffer.from(offer.pdf)
})

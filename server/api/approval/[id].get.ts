export default defineEventHandler(async (event) => {
  await requireReviewer(event)
  const id = rabId(event)
  const submission = await db().rabSubmission.findFirst({
    where: { draftId: id, decision: null },
    select: { version: true, snapshot: true },
  })
  if (!submission) throw createError({ statusCode: 404, message: 'Tidak ada pengajuan aktif untuk RAB ini.' })
  return submission
})

export default defineEventHandler(async (event) => {
  const creatorId = await requireAdmin(event)
  const draft = await readRabDraft(rabId(event), creatorId)
  if (!draft) throw createError({ statusCode: 404, message: 'Draf tidak ditemukan.' })

  return serializeRabDraft(draft)
})

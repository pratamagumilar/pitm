import { z } from 'zod'
import { offerContentSchema } from '#shared/offer'
import type { H3Event } from 'h3'
import type { Prisma } from '../../generated/prisma/client'

export const offerSummary = {
  id: true, rabVersion: true, version: true, issuedAt: true, number: true, content: true,
} satisfies Prisma.OfferSelect

export const offerPage = z.string().regex(/^[1-9]\d{0,8}$/).optional()

export function parseOfferPage(event: H3Event) {
  const page = offerPage.safeParse(getQuery(event).page)
  if (!page.success) throw createError({ statusCode: 400, message: 'Halaman tidak valid.' })
  return Number(page.data ?? 1)
}

export function ownedOffer(id: string, creatorId: string) {
  return { id, submission: { draft: { creatorId } } }
}

export async function lockApprovedRab(tx: Prisma.TransactionClient, draftId: string, creatorId: string, version: number) {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "RabDraft" WHERE "id" = ${draftId}::uuid AND "creatorId" = ${creatorId}::uuid AND "status" = 'APPROVED' AND "version" = ${version} FOR UPDATE`
  return rows.length === 1
}

export function offerVersionConflict() {
  return createError({ statusCode: 409, message: 'Draf atau versi RAB sudah berubah. Muat ulang untuk melihat versi terbaru.' })
}

export const offerSaveSchema = z.object({
  id: z.uuid(),
  version: z.int().min(0).max(2_147_483_646),
  rabVersion: z.int().positive().max(2_147_483_647),
  replacesId: z.uuid().optional(),
  content: offerContentSchema,
})

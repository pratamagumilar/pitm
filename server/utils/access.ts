import type { H3Event } from 'h3'
import type { ZodType } from 'zod'
import { z } from 'zod'

async function currentAccount(event: H3Event) {
  const { user } = await requireUserSession(event)
  return db().user.findUnique({ where: { id: user.id }, select: { id: true, role: true } })
}

export async function requireAdmin(event: H3Event) {
  const account = await currentAccount(event)
  if (account?.role !== 'ADMIN') throw createError({ statusCode: 403, message: 'Akses RAB hanya untuk Admin.' })
  return account.id
}

export async function requireReviewer(event: H3Event) {
  const account = await currentAccount(event)
  if (account?.role !== 'OPERASIONAL' && account?.role !== 'DIREKSI') {
    throw createError({ statusCode: 403, message: 'Persetujuan RAB hanya untuk Operasional atau Direksi.' })
  }
  return account.id
}

export async function readJson<T>(event: H3Event, schema: ZodType<T>) {
  const fetchSite = getRequestHeader(event, 'sec-fetch-site')
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    throw createError({ statusCode: 403, message: 'Permintaan harus berasal dari aplikasi ini.' })
  }

  // Requiring JSON also blocks cross-origin form POSTs from browsers without Fetch Metadata.
  const contentType = getRequestHeader(event, 'content-type')?.split(';')[0]?.trim().toLowerCase()
  if (contentType !== 'application/json') {
    throw createError({ statusCode: 415, message: 'Permintaan harus menggunakan JSON.' })
  }

  const maxBytes = 256 * 1024
  const request = event.node.req
  const chunks: Buffer[] = []
  let length = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > maxBytes) {
      setResponseHeader(event, 'connection', 'close')
      throw createError({ statusCode: 413, message: 'Ukuran data melebihi batas.' })
    }
    chunks.push(chunk)
  }

  try {
    const input: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    return schema.parse(input)
  } catch {
    throw createError({ statusCode: 400, message: 'Data tidak valid. Periksa kembali isian Anda.' })
  }
}

export function rabId(event: H3Event) {
  const parsed = z.uuid().safeParse(getRouterParam(event, 'id'))
  if (!parsed.success) throw createError({ statusCode: 404, message: 'Draf tidak ditemukan.' })
  return parsed.data
}

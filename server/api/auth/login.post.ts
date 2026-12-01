import { credentialsSchema } from '#shared/auth'

const attempts = new Map<string, number>()
let resetAt = 0

export default defineEventHandler(async (event) => {
  const { email, password } = await readJson(event, credentialsSchema)
  const now = Date.now()
  if (now >= resetAt) {
    attempts.clear()
    resetAt = now + 60_000
  }

  // ponytail: single Nitro process uses its socket IP; move this limit to trusted ingress before running multiple replicas.
  const ip = getRequestIP(event) ?? 'unknown'
  const count = attempts.get(ip) ?? 0
  if (count >= 15 || (!attempts.has(ip) && attempts.size >= 4096)) {
    setResponseHeader(event, 'retry-after', Math.ceil((resetAt - now) / 1000))
    throw createError({ statusCode: 429, message: 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.' })
  }
  attempts.set(ip, count + 1)

  const account = await db().user.findUnique({ where: { email } })
  const valid = await passwordMatches(password, account?.passwordHash)
  if (!account || !valid) {
    throw createError({ statusCode: 401, message: 'Email atau kata sandi salah.' })
  }

  await replaceUserSession(event, { user: { id: account.id, name: account.name, role: account.role } })
  return { ok: true }
})

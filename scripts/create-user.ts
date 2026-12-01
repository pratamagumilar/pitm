import 'dotenv/config'
import { z } from 'zod'
import { credentialsSchema, roles } from '../shared/auth'
import { db } from '../server/utils/db'
import { makePasswordHash } from '../server/utils/password'

const [email, name, role = 'ADMIN'] = process.argv.slice(2)
const database = URL.parse(process.env.DATABASE_URL ?? '')
const demoAccounts = process.env.PITM_DEMO_ACCOUNTS === 'true'
  && process.env.NODE_ENV !== 'production'
  && ['localhost', '127.0.0.1', '[::1]'].includes(database?.hostname ?? '')
const password = demoAccounts ? '1234' : process.env.PITM_USER_PASSWORD
const input = credentialsSchema.extend({
  name: z.string().trim().min(1).max(120),
  role: z.enum(roles),
  password: demoAccounts ? z.literal('1234') : z.string().min(12).max(128),
}).safeParse({ email, name, role, password })

if (!input.success) {
  console.error('Gunakan npm run user:create -- EMAIL NAMA [ADMIN|OPERASIONAL|DIREKSI].')
  if (!demoAccounts) console.error('Atur PITM_USER_PASSWORD (12–128 karakter).')
  process.exit(1)
}

const client = db()
try {
  const { password: secret, ...account } = input.data
  await client.user.create({ data: { ...account, passwordHash: await makePasswordHash(secret) } })
  console.log(`Akun ${account.email} dibuat sebagai ${account.role}.`)
} catch (error) {
  if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') {
    console.error('Email sudah digunakan. Akun lama tidak diubah.')
  } else {
    console.error('Akun gagal dibuat. Periksa koneksi database dan migrasi.')
  }
  process.exitCode = 1
} finally {
  await client.$disconnect()
}

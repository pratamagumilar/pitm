import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client'

const globalDb = globalThis as typeof globalThis & { pitmDb?: PrismaClient }

export function db() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL belum dikonfigurasi.')
  return globalDb.pitmDb ??= new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 5 }) })
}

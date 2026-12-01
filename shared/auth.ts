import { z } from 'zod'

export const roles = ['ADMIN', 'OPERASIONAL', 'DIREKSI'] as const
export type Role = typeof roles[number]
export const roleLabels: Record<Role, string> = {
  ADMIN: 'Admin',
  OPERASIONAL: 'Operasional',
  DIREKSI: 'Direksi',
}

export const credentialsSchema = z.object({
  email: z.email().trim().toLowerCase().max(254),
  password: z.string().min(1).max(128),
})

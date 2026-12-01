import type { Role } from './auth'
import '#auth-utils'

declare module '#auth-utils' {
  interface User {
    id: string
    name: string
    role: Role
  }
}

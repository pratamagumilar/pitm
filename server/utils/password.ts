import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
const keyLength = 64
const missingAccountHash = `${'0'.repeat(32)}:${'0'.repeat(keyLength * 2)}`
const scryptOptions = { N: 32_768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keyLength, scryptOptions, (error, hash) => {
      if (error) reject(error)
      else resolve(hash)
    })
  })
}

export async function makePasswordHash(password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = await derive(password, salt)
  return `${salt}:${hash.toString('hex')}`
}

export async function passwordMatches(password: string, storedHash = missingAccountHash) {
  const [salt, hex] = storedHash.split(':')
  if (!salt || !hex || !/^[a-f0-9]{128}$/.test(hex)) return false
  const hash = await derive(password, salt)
  return timingSafeEqual(hash, Buffer.from(hex, 'hex'))
}

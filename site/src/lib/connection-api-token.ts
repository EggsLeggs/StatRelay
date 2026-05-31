import crypto from 'node:crypto'

import { env } from '@/env'

const ALGORITHM = 'aes-256-gcm'
const ENCRYPTED_PREFIX = 'enc:v1:'
const IV_LENGTH = 12

function getEncryptionKey(): Buffer {
  return crypto
    .createHash('sha256')
    .update(env.PAYLOAD_SECRET)
    .update('connection-api-token')
    .digest()
}

export function isEncryptedConnectionApiToken(value: string): boolean {
  return value.startsWith(ENCRYPTED_PREFIX)
}

export function encryptConnectionApiToken(plaintext: string): string {
  const iv = crypto.randomBytes(IV_LENGTH)
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()

  return `${ENCRYPTED_PREFIX}${iv.toString('base64url')}.${encrypted.toString('base64url')}.${tag.toString('base64url')}`
}

export function decryptConnectionApiToken(value: string): string {
  if (!isEncryptedConnectionApiToken(value)) {
    return value
  }

  const payload = value.slice(ENCRYPTED_PREFIX.length)
  const [ivPart, encryptedPart, tagPart] = payload.split('.')

  if (!ivPart || !encryptedPart || !tagPart) {
    throw new Error('Invalid encrypted connection API token format.')
  }

  const iv = Buffer.from(ivPart, 'base64url')
  const encrypted = Buffer.from(encryptedPart, 'base64url')
  const tag = Buffer.from(tagPart, 'base64url')
  const decipher = crypto.createDecipheriv(ALGORITHM, getEncryptionKey(), iv)
  decipher.setAuthTag(tag)

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8')
}

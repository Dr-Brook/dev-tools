export function uuidV4(): string {
  // crypto.randomUUID() requires secure context (HTTPS or localhost)
  // Fallback for HTTP contexts like Tailscale IPs
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // RFC4122 v4 fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15) >> (c === 'x' ? 0 : 2)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export function uuidV7(): string {
  const timestamp = Date.now()
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)

  // 48-bit timestamp (ms since epoch)
  bytes[0] = (timestamp / 2 ** 40) & 0xff
  bytes[1] = (timestamp / 2 ** 32) & 0xff
  bytes[2] = (timestamp / 2 ** 24) & 0xff
  bytes[3] = (timestamp / 2 ** 16) & 0xff
  bytes[4] = (timestamp / 2 ** 8) & 0xff
  bytes[5] = timestamp & 0xff

  // version 7
  bytes[6] = (bytes[6] & 0x0f) | 0x70
  // variant 10xx
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function bulkUuidV4(count: number): string[] {
  return Array.from({ length: count }, () => uuidV4())
}

export function bulkUuidV7(count: number): string[] {
  return Array.from({ length: count }, () => uuidV7())
}

export type UuidFormat = 'lowercase' | 'uppercase' | 'no-dashes'

export function formatUuid(uuid: string, format: UuidFormat): string {
  switch (format) {
    case 'uppercase':
      return uuid.toUpperCase()
    case 'no-dashes':
      return uuid.replace(/-/g, '')
    case 'lowercase':
    default:
      return uuid.toLowerCase()
  }
}
import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

interface HashInfo {
  name: string
  minLength: number
  maxLength: number
  regex: RegExp
  charset: 'hex' | 'base64' | 'mixed'
  description: string
}

const HASH_TYPES: HashInfo[] = [
  { name: 'MD5', minLength: 32, maxLength: 32, regex: /^[a-f0-9]{32}$/i, charset: 'hex', description: '128-bit hash, commonly used for checksums. NOT cryptographically secure.' },
  { name: 'MD4', minLength: 32, maxLength: 32, regex: /^[a-f0-9]{32}$/i, charset: 'hex', description: '128-bit hash, predecessor of MD5.' },
  { name: 'NTLM', minLength: 32, maxLength: 32, regex: /^[a-f0-9]{32}$/i, charset: 'hex', description: 'Microsoft NT LAN Manager hash (MD4 of UTF-16LE password).' },
  { name: 'SHA-1', minLength: 40, maxLength: 40, regex: /^[a-f0-9]{40}$/i, charset: 'hex', description: '160-bit hash. Deprecated for security use.' },
  { name: 'SHA-224', minLength: 56, maxLength: 56, regex: /^[a-f0-9]{56}$/i, charset: 'hex', description: '224-bit truncated SHA-2 variant.' },
  { name: 'SHA-256', minLength: 64, maxLength: 64, regex: /^[a-f0-9]{64}$/i, charset: 'hex', description: '256-bit SHA-2 hash. Widely used and secure.' },
  { name: 'SHA-384', minLength: 96, maxLength: 96, regex: /^[a-f0-9]{96}$/i, charset: 'hex', description: '384-bit SHA-2 hash.' },
  { name: 'SHA-512', minLength: 128, maxLength: 128, regex: /^[a-f0-9]{128}$/i, charset: 'hex', description: '512-bit SHA-2 hash.' },
  { name: 'SHA3-256', minLength: 64, maxLength: 64, regex: /^[a-f0-9]{64}$/i, charset: 'hex', description: '256-bit SHA-3 (Keccak) hash.' },
  { name: 'SHA3-512', minLength: 128, maxLength: 128, regex: /^[a-f0-9]{128}$/i, charset: 'hex', description: '512-bit SHA-3 (Keccak) hash.' },
  { name: 'RIPEMD-160', minLength: 40, maxLength: 40, regex: /^[a-f0-9]{40}$/i, charset: 'hex', description: '160-bit RIPEMD hash.' },
  { name: 'CRC32', minLength: 8, maxLength: 8, regex: /^[a-f0-9]{8}$/i, charset: 'hex', description: '32-bit cyclic redundancy check. Not a cryptographic hash.' },
  { name: 'bcrypt', minLength: 60, maxLength: 60, regex: /^\$2[aby]?\$\d{2}\$[./A-Za-z0-9]{22}[./A-Za-z0-9]{31}$/, charset: 'mixed', description: 'bcrypt password hash. Cost factor visible in hash.' },
  { name: 'scrypt', minLength: 88, maxLength: 200, regex: /^scrypt:\d+:\d+:\d+:/, charset: 'mixed', description: 'scrypt password-based key derivation hash.' },
  { name: 'Argon2', minLength: 60, maxLength: 200, regex: /^\$argon2(id?|d)\$/, charset: 'mixed', description: 'Argon2 password hash (Argon2i, Argon2d, Argon2id).' },
  { name: 'MySQL 4.1+', minLength: 41, maxLength: 41, regex: /^\*[a-f0-9]{40}$/i, charset: 'hex', description: 'MySQL 4.1+ password hash (SHA-1 of SHA-1).' },
  { name: 'JWT', minLength: 100, maxLength: 1000, regex: /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/, charset: 'mixed', description: 'JSON Web Token (3 Base64URL segments separated by dots).' },
  { name: 'Base64', minLength: 4, maxLength: 0, regex: /^[A-Za-z0-9+/]+=*$/, charset: 'base64', description: 'Base64 encoded string (not a hash).' },
]

function identifyHash(input: string): { name: string; confidence: string; description: string }[] {
  const trimmed = input.trim()
  if (!trimmed) return []

  const results: { name: string; confidence: string; description: string }[] = []

  for (const ht of HASH_TYPES) {
    const lenMatch = trimmed.length >= ht.minLength && (ht.maxLength === 0 || trimmed.length <= ht.maxLength)
    const regexMatch = ht.regex.test(trimmed)
    if (lenMatch || regexMatch) {
      let confidence = 'Low'
      if (regexMatch && lenMatch) confidence = 'High'
      else if (regexMatch || lenMatch) confidence = 'Medium'
      results.push({ name: ht.name, confidence, description: ht.description })
    }
  }

  // Special cases
  if (trimmed.startsWith('$2a$') || trimmed.startsWith('$2b$') || trimmed.startsWith('$2y$')) {
    results.unshift({ name: 'bcrypt', confidence: 'High', description: 'bcrypt password hash. Cost factor visible in hash.' })
  }
  if (trimmed.startsWith('$6$')) {
    results.unshift({ name: 'SHA-512 (Unix crypt)', confidence: 'High', description: 'Unix crypt-style SHA-512 password hash.' })
  }
  if (trimmed.startsWith('$5$')) {
    results.unshift({ name: 'SHA-256 (Unix crypt)', confidence: 'High', description: 'Unix crypt-style SHA-256 password hash.' })
  }
  if (trimmed.startsWith('$1$')) {
    results.unshift({ name: 'MD5 (Unix crypt)', confidence: 'High', description: 'Unix crypt-style MD5 password hash.' })
  }

  // Remove duplicates (bcrypt might appear twice)
  const seen = new Set<string>()
  const unique: typeof results = []
  for (const r of results) {
    const key = r.name + r.confidence
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(r)
    }
  }

  // Sort by confidence
  const order = { High: 0, Medium: 1, Low: 2 }
  unique.sort((a, b) => order[a.confidence as keyof typeof order] - order[b.confidence as keyof typeof order])

  return unique
}

export default function HashIdentifier() {
  const [input, setInput] = useState('')
  const results = identifyHash(input)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Hash to Identify</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a hash to identify its type..."
          rows={3}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      {input.trim() && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Length:</span>
            <span className="text-sm text-gray-200 font-mono">{input.trim().length}</span>
            <span className="text-sm text-gray-400">•</span>
            <span className="text-sm text-gray-400">Characters:</span>
            <span className="text-sm text-gray-200 font-mono">
              {/^[a-f0-9]+$/i.test(input.trim()) ? 'hexadecimal' : /^[A-Za-z0-9+/]+=*$/.test(input.trim()) ? 'Base64-like' : 'mixed'}
            </span>
          </div>

          {results.length > 0 ? (
            <div className="flex flex-col gap-2">
              {results.map((r, i) => (
                <div
                  key={i}
                  className={`rounded-lg border p-3 ${
                    r.confidence === 'High'
                      ? 'border-green-500/30 bg-green-500/10'
                      : r.confidence === 'Medium'
                      ? 'border-yellow-500/30 bg-yellow-500/10'
                      : 'border-gray-700 bg-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-200">{r.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      r.confidence === 'High'
                        ? 'bg-green-400/20 text-green-400'
                        : r.confidence === 'Medium'
                        ? 'bg-yellow-400/20 text-yellow-400'
                        : 'bg-gray-600/20 text-gray-400'
                    }`}>
                      {r.confidence}
                    </span>
                    <CopyButton text={r.name} />
                  </div>
                  <p className="mt-1 text-xs text-gray-400">{r.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-400">
              No matching hash types found. The input may not be a known hash format.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
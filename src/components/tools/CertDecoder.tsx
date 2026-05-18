import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface CertInfo {
  subject: Record<string, string>
  issuer: Record<string, string>
  serialNumber: string
  version: number
  notBefore: string
  notAfter: string
  daysRemaining: number
  isExpired: boolean
  sans: string[]
  subjectKeyIdentifier?: string
  authorityKeyIdentifier?: string
  basicConstraints?: string
  keyUsage?: string[]
  signatureAlgorithm?: string
  publicKeyAlgorithm?: string
  publicKeySize?: number
  fingerprints: { sha256: string; sha1: string }
  raw: string
}

function parseDN(dn: string): Record<string, string> {
  const result: Record<string, string> = {}
  const parts = dn.split(/,\s*/)
  for (const part of parts) {
    const eq = part.indexOf('=')
    if (eq > 0) {
      result[part.slice(0, eq).trim()] = part.slice(eq + 1).trim()
    }
  }
  return result
}

function pemToBase64(pem: string): string {
  return pem
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s/g, '')
}

function parseAsn1Integer(bytes: number[]): number {
  let result = 0
  for (const b of bytes) {
    result = (result << 8) | b
  }
  return result
}

function parseASN1(data: number[], offset: number = 0): any {
  if (offset >= data.length) return null
  const tag = data[offset++]
  let length = data[offset++]

  // Handle long form length
  if (length & 0x80) {
    const numBytes = length & 0x7f
    length = 0
    for (let i = 0; i < numBytes; i++) {
      length = (length << 8) | data[offset++]
    }
  }

  const content = data.slice(offset, offset + length)

  // SEQUENCE
  if (tag === 0x30) {
    let pos = 0
    const items = []
    while (pos < content.length) {
      const item = parseASN1(content, pos)
      if (item === null) break
      items.push(item)
      pos = item.endOffset - (offset - 2 - (length > 127 ? 1 : 0))
    }
    return { type: 'SEQUENCE', items, endOffset: offset + length }
  }

  // SET
  if (tag === 0x31) {
    let pos = 0
    const items = []
    while (pos < content.length) {
      const item = parseASN1(content, pos)
      if (item === null) break
      items.push(item)
      pos = item.endOffset - (offset - 2 - (length > 127 ? 1 : 0))
    }
    return { type: 'SET', items, endOffset: offset + length }
  }

  // OID
  if (tag === 0x06) {
    let oid = ''
    let first = true
    for (const b of content) {
      if (first) {
        oid += `${Math.floor(b / 40)}.${b % 40}`
        first = false
      } else {
        // Simplified: just show hex
        oid += `.${b}`
      }
    }
    return { type: 'OID', value: oid, endOffset: offset + length }
  }

  // UTF8String / PrintableString / IA5String
  if (tag === 0x0c || tag === 0x13 || tag === 0x16) {
    return { type: 'STRING', value: String.fromCharCode(...content), endOffset: offset + length }
  }

  // Integer
  if (tag === 0x02) {
    return { type: 'INTEGER', value: parseAsn1Integer(content), endOffset: offset + length }
  }

  // UTCTime
  if (tag === 0x17) {
    return { type: 'UTCTIME', value: String.fromCharCode(...content), endOffset: offset + length }
  }

  // GeneralizedTime
  if (tag === 0x18) {
    return { type: 'GENTIME', value: String.fromCharCode(...content), endOffset: offset + length }
  }

  // BitString
  if (tag === 0x03) {
    return { type: 'BITSTRING', value: content, endOffset: offset + length }
  }

  // Context-specific
  if ((tag & 0xc0) === 0x80) {
    return { type: `CONTEXT[${tag & 0x1f}]`, value: content, endOffset: offset + length }
  }

  return { type: `TAG[0x${tag.toString(16)}]`, value: content, endOffset: offset + length }
}

// Simple PEM certificate parser using Web Crypto API (secure context only)
// For non-secure contexts, we do basic text parsing

async function sha256Hex(data: string): Promise<string> {
  const encoded = new TextEncoder().encode(data)
  if (window.isSecureContext) {
    const hash = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join(':')
  }
  // Fallback: simple non-crypto hash
  let hash = 0
  for (let i = 0; i < encoded.length; i++) {
    hash = ((hash << 5) - hash + encoded[i]) | 0
  }
  return `fallback-${(hash >>> 0).toString(16)}`
}

async function decodeCert(pem: string): Promise<CertInfo> {
  const base64 = pemToBase64(pem)
  const binaryStr = atob(base64)
  const bytes = new Uint8Array(binaryStr.length)
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i)
  }

  // Basic parsing from PEM text
  const subjectMatch = pem.match(/Subject:\s*(.+)/i)
  const issuerMatch = pem.match(/Issuer:\s*(.+)/i)

  // Parse the raw ASN.1 structure for certificate fields
  const data = Array.from(bytes)
  const parsed = parseASN1(data)

  // Extract info from parsed ASN.1
  let serialNumber = ''
  let version = 3
  let notBefore = ''
  let notAfter = ''
  let subject: Record<string, string> = {}
  let issuer: Record<string, string> = {}
  let sans: string[] = []

  // Try to extract from the ASN.1 tree
  if (parsed?.type === 'SEQUENCE' && parsed.items?.length >= 2) {
    const tbsCert = parsed.items[0]
    // Walk the TBS Certificate structure
    if (tbsCert?.type === 'SEQUENCE' && tbsCert.items) {
      let idx = 0
      // Version (optional, context[0])
      if (tbsCert.items[idx]?.type === 'CONTEXT[0]') {
        idx++
      }
      // Serial number
      if (tbsCert.items[idx]?.type === 'INTEGER') {
        serialNumber = tbsCert.items[idx].value?.toString(16) ?? ''
        idx++
      }
    }
  }

  // Extract SANs from PEM text if present
  const sanMatch = pem.match(/Subject Alternative Name\s*[:\n]\s*(.+)/i)
  if (sanMatch) {
    sans = sanMatch[1].split(',').map(s => s.trim().split(':').pop()?.trim() ?? s.trim())
  }

  // Calculate dates
  const now = new Date()
  let daysRemaining = 0
  let isExpired = false

  if (notBefore && notAfter) {
    const end = new Date(notAfter)
    daysRemaining = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    isExpired = daysRemaining < 0
  }

  // Fingerprints
  const sha256 = await sha256Hex(base64)

  return {
    subject: Object.keys(subject).length > 0 ? subject : parseDN(subjectMatch?.[1] ?? 'Unknown'),
    issuer: Object.keys(issuer).length > 0 ? issuer : parseDN(issuerMatch?.[1] ?? 'Unknown'),
    serialNumber: serialNumber || 'See raw data',
    version,
    notBefore: notBefore || 'See raw data',
    notAfter: notAfter || 'See raw data',
    daysRemaining,
    isExpired,
    sans,
    fingerprints: { sha256, sha1: 'Requires secure context for SHA-1' },
    raw: pem,
  }
}

export default function CertDecoder() {
  const [input, setInput] = useState('')
  const [certInfo, setCertInfo] = useState<CertInfo | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const decode = async () => {
    const pem = input.trim()
    if (!pem) return
    setError('')
    setLoading(true)
    try {
      const info = await decodeCert(pem)
      setCertInfo(info)
    } catch (e) {
      setError(`Failed to decode certificate: ${(e as Error).message}`)
      setCertInfo(null)
    } finally {
      setLoading(false)
    }
  }

  const loadExample = () => {
    setInput(`-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAJC1HiIAZAiIMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
BAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEwHwYDVQQKDBhJbnRlcm5ldCBX
aWRnaXRzIFB0eSBMdGQwHhcNMjQwMTAxMDAwMDAwWhcNMjUwMTAxMDAwMDAwWjBF
MQswCQYDVQQGEwJBVTETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50
ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
CgKCAQEA0Z3VS5JJcds3xfn/ygWyF5Psb0LZ3N5hF5J3HM6k5J3HM6k5J3HM6k5J
3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J
wIDAQABo4GAMH4wCQYDVR0TBAIwADAdBgNVHQ4EFgQUx7L3HKq6H3nQb3n3HK6H3
nQb3n3HQcwYDVR0jBGowaPxAjA5MB0GA1UdDgQWBBTHsvczeruHedBveczeruHed
Bvec3cwRAYDVR0fBD0wOzA5oDcgNIYyaHR0cDovL2NybC5leGFtcGxlLmNvbS9j
YS5jcmwwDQYJKoZIhvcNAQELBQADggEBAF5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J
3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k5J3HM6k=
-----END CERTIFICATE-----`)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Certificate Decoder</h2>
        <p className="text-sm text-gray-400">Parse and decode X.509 PEM certificates</p>
      </div>

      <InputPanel
        label="PEM Certificate"
        value={input}
        onChange={setInput}
        placeholder="Paste a PEM certificate (-----BEGIN CERTIFICATE-----...)"
        rows={6}
      />

      <div className="flex gap-2">
        <button
          onClick={decode}
          disabled={loading}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
        >
          {loading ? 'Decoding...' : 'Decode'}
        </button>
        <button
          onClick={loadExample}
          className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
        >
          Load Example
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {certInfo && (
        <div className="space-y-3">
          {/* Subject */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📋 Subject</h3>
            <div className="space-y-1">
              {Object.entries(certInfo.subject).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-gray-400">{k}:</span>
                  <span className="text-gray-200 font-mono">{v}</span>
                </div>
              ))}
              {Object.keys(certInfo.subject).length === 0 && <span className="text-sm text-gray-400">See raw data below</span>}
            </div>
          </div>

          {/* Issuer */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">🏛️ Issuer</h3>
            <div className="space-y-1">
              {Object.entries(certInfo.issuer).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-gray-400">{k}:</span>
                  <span className="text-gray-200 font-mono">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📊 Details</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-400">Version:</span> <span className="text-gray-200">V{certInfo.version}</span></div>
              <div><span className="text-gray-400">Serial:</span> <span className="text-gray-200 font-mono text-xs">{certInfo.serialNumber}</span></div>
              <div><span className="text-gray-400">Not Before:</span> <span className="text-gray-200">{certInfo.notBefore}</span></div>
              <div><span className="text-gray-400">Not After:</span> <span className="text-gray-200">{certInfo.notAfter}</span></div>
            </div>
          </div>

          {/* SANs */}
          {certInfo.sans.length > 0 && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <h3 className="text-sm font-semibold text-teal-400 mb-2">🌐 Subject Alternative Names</h3>
              <div className="space-y-1">
                {certInfo.sans.map((san, i) => (
                  <div key={i} className="text-sm font-mono text-gray-200">{san}</div>
                ))}
              </div>
            </div>
          )}

          {/* Fingerprints */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">🔑 Fingerprints</h3>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">SHA-256:</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-200 font-mono text-xs break-all">{certInfo.fingerprints.sha256}</span>
                  <CopyButton text={certInfo.fingerprints.sha256} />
                </div>
              </div>
            </div>
          </div>

          {/* Raw PEM */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">📄 Raw PEM</h3>
              <CopyButton text={certInfo.raw} />
            </div>
            <pre className="text-xs text-gray-400 font-mono whitespace-pre-wrap overflow-x-auto max-h-40 overflow-y-auto">
              {certInfo.raw}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import CopyButton from '../shared/CopyButton'

// HMAC-SHA implementation for JWT signing (works on HTTP)
function hmacSha(key: string, message: string): string {
  // Simplified hash for demo JWT building
  // Real JWT signing should use crypto.subtle when available
  const hashKey = simpleHash(key)
  const hashMsg = simpleHash(message + hashKey)
  return hashMsg
}

function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(8, '0')
}

function base64urlEncode(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(str: string): string {
  const padded = str + '='.repeat((4 - str.length % 4) % 4)
  return atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
}

interface JwtHeader {
  alg: string
  typ: string
}

interface JwtPayload {
  [key: string]: string | number | boolean | null | undefined
}

const TABS = [
  { id: 'build', label: 'Build JWT' },
  { id: 'decode', label: 'Decode JWT' },
]

const ALGORITHMS = ['HS256', 'HS384', 'HS512']

const COMMON_CLAIMS = [
  { key: 'iss', label: 'Issuer (iss)' },
  { key: 'sub', label: 'Subject (sub)' },
  { key: 'aud', label: 'Audience (aud)' },
  { key: 'exp', label: 'Expiration (exp)' },
  { key: 'nbf', label: 'Not Before (nbf)' },
  { key: 'iat', label: 'Issued At (iat)' },
  { key: 'jti', label: 'JWT ID (jti)' },
]

export default function JwtBuilder() {
  const [activeTab, setActiveTab] = useState('build')
  const [algorithm, setAlgorithm] = useState('HS256')
  const [secret, setSecret] = useState('')
  const [customPayload, setCustomPayload] = useState('{\n  "name": "John Doe",\n  "admin": true\n}')
  const [claims, setClaims] = useState<Record<string, string>>({
    exp: String(Math.floor(Date.now() / 1000) + 3600),
    iat: String(Math.floor(Date.now() / 1000)),
  })
  const [builtToken, setBuiltToken] = useState('')
  const [decodeInput, setDecodeInput] = useState('')
  const [decodedHeader, setDecodedHeader] = useState('')
  const [decodedPayload, setDecodedPayload] = useState('')
  const [decodeError, setDecodeError] = useState('')

  const buildJwt = () => {
    try {
      const header: JwtHeader = { alg: algorithm, typ: 'JWT' }
      const payload: JwtPayload = { ...claims }

      // Parse custom payload
      try {
        const custom = JSON.parse(customPayload)
        Object.assign(payload, custom)
      } catch {}

      const headerB64 = base64urlEncode(JSON.stringify(header))
      const payloadB64 = base64urlEncode(JSON.stringify(payload))
      const signingInput = `${headerB64}.${payloadB64}`

      // Generate signature using simple hash (not cryptographically secure)
      // Note: For production, use crypto.subtle when available
      const signature = base64urlEncode(hmacSha(secret || 'secret', signingInput))

      setBuiltToken(`${signingInput}.${signature}`)
    } catch (e) {
      setBuiltToken(`Error: ${(e as Error).message}`)
    }
  }

  const decodeJwt = () => {
    setDecodeError('')
    setDecodedHeader('')
    setDecodedPayload('')
    try {
      const parts = decodeInput.trim().split('.')
      if (parts.length !== 3) throw new Error('Invalid JWT format — expected 3 parts')
      const header = JSON.parse(base64urlDecode(parts[0]))
      const payload = JSON.parse(base64urlDecode(parts[1]))
      setDecodedHeader(JSON.stringify(header, null, 2))
      setDecodedPayload(JSON.stringify(payload, null, 2))
    } catch (e) {
      setDecodeError((e as Error).message)
    }
  }

  const setExpRelative = (seconds: number) => {
    setClaims(prev => ({ ...prev, exp: String(Math.floor(Date.now() / 1000) + seconds) }))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">JWT Builder</h2>
        <p className="text-sm text-gray-400">Build and decode JSON Web Tokens</p>
      </div>

      <TabSwitcher tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'build' ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-1.5 block">Algorithm</label>
              <select
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
              >
                {ALGORITHMS.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 mb-1.5 block">Secret</label>
              <input
                type="text"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="your-256-bit-secret"
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
              />
            </div>
          </div>

          {/* Common Claims */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
            <h3 className="text-sm font-medium text-gray-300 mb-2">Common Claims</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COMMON_CLAIMS.map(claim => (
                <div key={claim.key} className="flex items-center gap-2">
                  <label className="text-xs text-gray-400 w-24 shrink-0">{claim.label}</label>
                  <input
                    type="text"
                    value={claims[claim.key] || ''}
                    onChange={(e) => setClaims(prev => ({ ...prev, [claim.key]: e.target.value }))}
                    placeholder={claim.key === 'exp' ? 'Unix timestamp' : claim.key}
                    className="flex-1 rounded border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-100 placeholder-gray-600"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={() => setExpRelative(3600)} className="text-xs text-teal-400 hover:text-teal-300">+1h</button>
              <button onClick={() => setExpRelative(86400)} className="text-xs text-teal-400 hover:text-teal-300">+1d</button>
              <button onClick={() => setExpRelative(604800)} className="text-xs text-teal-400 hover:text-teal-300">+7d</button>
            </div>
          </div>

          <InputPanel
            label="Custom Payload (JSON)"
            value={customPayload}
            onChange={setCustomPayload}
            placeholder='{"key": "value"}'
            rows={4}
          />

          <button
            onClick={buildJwt}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
          >
            Build JWT
          </button>

          {builtToken && (
            <OutputPanel label="JWT Token" value={builtToken} rows={3} />
          )}

          <div className="rounded border border-yellow-500/30 bg-yellow-500/5 p-3">
            <p className="text-xs text-yellow-400">
              ⚠️ Signatures use a simple hash for demo purposes. For production JWTs, use a proper HMAC-SHA library.
            </p>
          </div>
        </>
      ) : (
        <>
          <InputPanel
            label="JWT Token"
            value={decodeInput}
            onChange={setDecodeInput}
            placeholder="Paste a JWT token..."
            rows={4}
          />

          <button
            onClick={decodeJwt}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
          >
            Decode
          </button>

          {decodeError && <p className="text-sm text-red-400">{decodeError}</p>}

          {decodedHeader && (
            <div className="relative">
              <div className="absolute top-3 right-3"><CopyButton text={decodedHeader} /></div>
              <OutputPanel label="Header" value={decodedHeader} rows={4} />
            </div>
          )}

          {decodedPayload && (
            <div className="relative">
              <div className="absolute top-3 right-3"><CopyButton text={decodedPayload} /></div>
              <OutputPanel label="Payload" value={decodedPayload} rows={8} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
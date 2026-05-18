import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

export default function JwtDecoder() {
  const [input, setInput] = useState('')

  const decoded = useMemo(() => {
    if (!input.trim()) return null
    const parts = input.trim().split('.')
    if (parts.length !== 3) return { error: 'Invalid JWT: must have 3 parts separated by dots' }

    try {
      const decode = (part: string) => {
        const padded = part.replace(/-/g, '+').replace(/_/g, '/')
        const base64 = padded + '='.repeat((4 - (padded.length % 4)) % 4)
        const json = atob(base64)
        return JSON.parse(json)
      }

      const header = decode(parts[0])
      const payload = decode(parts[1])

      const exp = payload.exp
        ? {
            unix: payload.exp,
            date: new Date(payload.exp * 1000).toLocaleString(),
            relative: formatRelative(payload.exp * 1000),
          }
        : null

      const iat = payload.iat
        ? {
            unix: payload.iat,
            date: new Date(payload.iat * 1000).toLocaleString(),
          }
        : null

      return { header, payload, exp, iat, error: '' }
    } catch (e) {
      return { error: `Failed to decode: ${(e as Error).message}` }
    }
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="JWT Token"
        value={input}
        onChange={setInput}
        placeholder="Paste your JWT token here..."
        rows={4}
      />

      {decoded?.error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {decoded.error}
        </div>
      )}

      {decoded && !decoded.error && (
        <>
          {/* Header */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-teal-400">Header</h3>
              <CopyButton text={JSON.stringify(decoded.header, null, 2)} />
            </div>
            <pre className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-teal-300 overflow-x-auto">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </div>

          {/* Payload */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-amber-400">Payload</h3>
              <CopyButton text={JSON.stringify(decoded.payload, null, 2)} />
            </div>
            <pre className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-amber-300 overflow-x-auto">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>
          </div>

          {/* Signature */}
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-medium text-gray-400">Signature</h3>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-500 break-all">
              {input.trim().split('.')[2] || '(empty)'}
            </div>
          </div>

          {/* Timestamp info */}
          {(decoded.exp || decoded.iat) && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {decoded.iat && (
                  <div>
                    <div className="text-xs text-gray-500">Issued At (iat)</div>
                    <div className="text-sm text-gray-200">{decoded.iat.date}</div>
                    <div className="text-xs text-gray-500">Unix: {decoded.iat.unix}</div>
                  </div>
                )}
                {decoded.exp && (
                  <div>
                    <div className="text-xs text-gray-500">Expires (exp)</div>
                    <div className="text-sm text-gray-200">{decoded.exp.date}</div>
                    <div className="text-xs text-gray-500">
                      {decoded.exp.relative} • Unix: {decoded.exp.unix}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function formatRelative(timestamp: number): string {
  const now = Date.now()
  const diff = timestamp - now
  const abs = Math.abs(diff)
  const suffix = diff > 0 ? 'from now' : 'ago'

  if (abs < 60000) return `${Math.round(abs / 1000)}s ${suffix}`
  if (abs < 3600000) return `${Math.round(abs / 60000)}m ${suffix}`
  if (abs < 86400000) return `${Math.round(abs / 3600000)}h ${suffix}`
  return `${Math.round(abs / 86400000)}d ${suffix}`
}
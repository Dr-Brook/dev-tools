import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

export default function TimestampConverter() {
  const [input, setInput] = useState('')
  const [now] = useState(() => Date.now())

  const parsed = useMemo(() => {
    if (!input.trim()) return null
    const trimmed = input.trim()

    // Try as number (Unix timestamp)
    const num = Number(trimmed)
    if (!isNaN(num)) {
      const ms = num > 1e12 ? num : num * 1000 // auto-detect seconds vs milliseconds
      const date = new Date(ms)
      if (!isNaN(date.getTime())) {
        return {
          unixSeconds: Math.floor(ms / 1000),
          unixMillis: ms,
          iso: date.toISOString(),
          local: date.toLocaleString(),
          utc: date.toUTCString(),
          relative: formatRelative(ms),
        }
      }
    }

    // Try as date string
    const date = new Date(trimmed)
    if (!isNaN(date.getTime())) {
      const ms = date.getTime()
      return {
        unixSeconds: Math.floor(ms / 1000),
        unixMillis: ms,
        iso: date.toISOString(),
        local: date.toLocaleString(),
        utc: date.toUTCString(),
        relative: formatRelative(ms),
      }
    }

    return null
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Input</label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Unix timestamp or date string..."
          className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
          className="rounded-lg bg-gray-800 px-3 py-2 text-xs text-gray-300 hover:bg-gray-700"
        >
          Now (seconds)
        </button>
        <button
          onClick={() => setInput(String(Date.now()))}
          className="rounded-lg bg-gray-800 px-3 py-2 text-xs text-gray-300 hover:bg-gray-700"
        >
          Now (milliseconds)
        </button>
        <button
          onClick={() => setInput(new Date().toISOString())}
          className="rounded-lg bg-gray-800 px-3 py-2 text-xs text-gray-300 hover:bg-gray-700"
        >
          Now (ISO)
        </button>
      </div>

      {/* Current time reference */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm">
        <div className="text-xs text-gray-500 mb-1">Current time</div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-300">
          <span>Unix: <span className="text-teal-400">{Math.floor(now / 1000)}</span></span>
          <span>ms: <span className="text-teal-400">{now}</span></span>
          <span>ISO: <span className="text-teal-400">{new Date(now).toISOString()}</span></span>
        </div>
      </div>

      {parsed && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { label: 'Unix (seconds)', value: String(parsed.unixSeconds) },
            { label: 'Unix (milliseconds)', value: String(parsed.unixMillis) },
            { label: 'ISO 8601', value: parsed.iso },
            { label: 'Local', value: parsed.local },
            { label: 'UTC', value: parsed.utc },
            { label: 'Relative', value: parsed.relative },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{item.label}</span>
                <CopyButton text={item.value} />
              </div>
              <div className="mt-1 font-mono text-sm text-gray-200 break-all">{item.value}</div>
            </div>
          ))}
        </div>
      )}

      {input && !parsed && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          Could not parse input. Enter a Unix timestamp or date string.
        </div>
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
  if (abs < 2592000000) return `${Math.round(abs / 86400000)}d ${suffix}`
  if (abs < 31536000000) return `${Math.round(abs / 2592000000)}mo ${suffix}`
  return `${Math.round(abs / 31536000000)}y ${suffix}`
}
import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import CopyButton from '../shared/CopyButton'

interface NormalizedEmail {
  original: string
  normalized: string
  isDuplicate: boolean
}

function normalizeEmail(email: string): string {
  let normalized = email.trim().toLowerCase()
  if (normalized.includes('@')) {
    const [local, domain] = normalized.split('@')
    // Remove dots (Gmail-specific)
    let cleanLocal = local.replace(/\./g, '')
    // Remove +tags
    cleanLocal = cleanLocal.replace(/\+.*$/, '')
    normalized = `${cleanLocal}@${domain}`
  }
  return normalized
}

export default function EmailNormalizer() {
  const [input, setInput] = useState('')

  const results: NormalizedEmail[] = useMemo(() => {
    if (!input.trim()) return []
    const lines = input.split('\n').filter(l => l.trim())
    const seen = new Set<string>()

    return lines.map(line => {
      const original = line.trim()
      const normalized = normalizeEmail(original)
      const isDuplicate = seen.has(normalized)
      seen.add(normalized)
      return { original, normalized, isDuplicate }
    })
  }, [input])

  const uniqueCount = results.filter(r => !r.isDuplicate).length
  const duplicateCount = results.filter(r => r.isDuplicate).length

  const normalizedList = results.filter(r => !r.isDuplicate).map(r => r.normalized).join('\n')

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Email Normalizer</h2>
        <p className="text-sm text-gray-400">Normalize emails — lowercase, remove dots, remove +tags, detect duplicates</p>
      </div>

      <InputPanel
        label="Email Addresses (one per line)"
        value={input}
        onChange={setInput}
        placeholder={"user@gmail.com\nUSER@gmail.com\nu.s.e.r+tag@gmail.com\nuser@example.com"}
        rows={8}
      />

      {results.length > 0 && (
        <>
          <div className="flex gap-4 text-sm">
            <span className="text-gray-400">Total: <span className="text-gray-200">{results.length}</span></span>
            <span className="text-gray-400">Unique: <span className="text-teal-400">{uniqueCount}</span></span>
            {duplicateCount > 0 && (
              <span className="text-gray-400">Duplicates: <span className="text-red-400">{duplicateCount}</span></span>
            )}
          </div>

          <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700 bg-gray-800">
                  <th className="px-3 py-2 text-left text-gray-400">Original</th>
                  <th className="px-3 py-2 text-left text-gray-400">Normalized</th>
                  <th className="px-3 py-2 text-center text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className={`border-b border-gray-800 last:border-0 ${r.isDuplicate ? 'opacity-50' : ''}`}>
                    <td className="px-3 py-1.5 font-mono text-gray-300 break-all">{r.original}</td>
                    <td className="px-3 py-1.5 font-mono text-teal-300 break-all">{r.normalized}</td>
                    <td className="px-3 py-1.5 text-center">
                      {r.isDuplicate ? (
                        <span className="text-red-400 text-xs">Duplicate</span>
                      ) : (
                        <span className="text-green-400 text-xs">Unique</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {uniqueCount > 0 && (
            <div className="relative">
              <div className="absolute top-3 right-3">
                <CopyButton text={normalizedList} />
              </div>
              <OutputPanel label="Unique Normalized Emails" value={normalizedList} rows={Math.min(uniqueCount, 10)} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
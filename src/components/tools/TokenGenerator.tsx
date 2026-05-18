import { useState, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?/',
}

type CharsetKey = keyof typeof CHARSETS

function generateToken(length: number, charsets: Record<CharsetKey, boolean>): string {
  let chars = ''
  if (charsets.uppercase) chars += CHARSETS.uppercase
  if (charsets.lowercase) chars += CHARSETS.lowercase
  if (charsets.numbers) chars += CHARSETS.numbers
  if (charsets.symbols) chars += CHARSETS.symbols
  if (!chars) chars = CHARSETS.lowercase + CHARSETS.numbers
  const arr = new Uint32Array(length)
  crypto.getRandomValues(arr)
  return Array.from(arr, (v) => chars[v % chars.length]).join('')
}

export default function TokenGenerator() {
  const [length, setLength] = useState(32)
  const [charsets, setCharsets] = useState<Record<CharsetKey, boolean>>({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: false,
  })
  const [bulkCount, setBulkCount] = useState(1)
  const [tokens, setTokens] = useState<string[]>([])
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false)

  const generate = useCallback(() => {
    const count = bulkCount
    const results: string[] = []
    for (let i = 0; i < count; i++) {
      results.push(generateToken(length, charsets))
    }
    setTokens(results)
  }, [length, charsets, bulkCount])

  const allText = tokens.join('\n')

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Length</label>
          <input
            type="number"
            min={4}
            max={512}
            value={length}
            onChange={(e) => setLength(Math.min(512, Math.max(4, Number(e.target.value) || 4)))}
            className="w-24 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Count</label>
          <input
            type="number"
            min={1}
            max={100}
            value={bulkCount}
            onChange={(e) => setBulkCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))}
            className="w-20 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          />
        </div>

        <button
          onClick={generate}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Generate
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium text-gray-300">Character Sets</span>
        <div className="flex flex-wrap gap-4">
          {(Object.keys(CHARSETS) as CharsetKey[]).map((key) => (
            <label key={key} className="flex cursor-pointer items-center gap-2">
              <button
                role="checkbox"
                aria-checked={charsets[key]}
                onClick={() => setCharsets((prev) => ({ ...prev, [key]: !prev[key] }))}
                className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                  charsets[key] ? 'border-teal-400 bg-teal-400' : 'border-gray-600 bg-gray-800'
                }`}
              >
                {charsets[key] && <span className="text-xs text-gray-950">✓</span>}
              </button>
              <span className="text-sm text-gray-300 capitalize">{key}</span>
            </label>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <button
            role="checkbox"
            aria-checked={excludeAmbiguous}
            onClick={() => setExcludeAmbiguous(!excludeAmbiguous)}
            className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
              excludeAmbiguous ? 'border-teal-400 bg-teal-400' : 'border-gray-600 bg-gray-800'
            }`}
          >
            {excludeAmbiguous && <span className="text-xs text-gray-950">✓</span>}
          </button>
          <span className="text-sm text-gray-300">Exclude ambiguous (0O, 1lI)</span>
        </label>
      </div>

      {tokens.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              {tokens.length} token{tokens.length !== 1 ? 's' : ''}
            </span>
            <CopyButton text={allText} />
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-sm max-h-64 overflow-y-auto">
            {tokens.map((token, i) => (
              <div key={i} className="py-0.5 text-gray-200 break-all">
                {token}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
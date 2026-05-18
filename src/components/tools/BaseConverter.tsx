import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

function bigIntToBase(n: bigint, toBase: number): string {
  if (n === 0n) return '0'
  if (toBase === 64) {
    const hex = n.toString(16)
    const padded = hex.length % 2 ? '0' + hex : hex
    const bytes = []
    for (let i = 0; i < padded.length; i += 2) {
      bytes.push(parseInt(padded.substr(i, 2), 16))
    }
    return btoa(String.fromCharCode(...bytes))
  }
  return n.toString(toBase)
}

interface BaseResult {
  label: string
  value: string
  base: number
}

export default function BaseConverter() {
  const [input, setInput] = useState('')
  const [inputBase, setInputBase] = useState(10)

  const results = useMemo((): BaseResult[] => {
    if (!input.trim()) return []
    try {
      let n: bigint | null
      if (inputBase === 64) {
        const decoded = atob(input)
        n = BigInt('0x' + Array.from(decoded, (c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(''))
      } else {
        n = BigInt(input)
      }
      if (n === null) return []

      const bases: BaseResult[] = [
        { label: 'Binary (Base 2)', value: bigIntToBase(n, 2), base: 2 },
        { label: 'Octal (Base 8)', value: bigIntToBase(n, 8), base: 8 },
        { label: 'Decimal (Base 10)', value: bigIntToBase(n, 10), base: 10 },
        { label: 'Hexadecimal (Base 16)', value: bigIntToBase(n, 16).toUpperCase(), base: 16 },
        { label: 'Base 36', value: bigIntToBase(n, 36).toUpperCase(), base: 36 },
        { label: 'Base 64', value: bigIntToBase(n, 64), base: 64 },
      ]
      return bases
    } catch {
      return []
    }
  }, [input, inputBase])

  const inputBases = [
    { value: 2, label: 'Binary' },
    { value: 8, label: 'Octal' },
    { value: 10, label: 'Decimal' },
    { value: 16, label: 'Hex' },
    { value: 36, label: 'Base36' },
    { value: 64, label: 'Base64' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-400">Input base:</span>
        {inputBases.map((b) => (
          <button
            key={b.value}
            onClick={() => setInputBase(b.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              inputBase === b.value
                ? 'bg-teal-400 text-gray-950'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <InputPanel
        label={`Number (base ${inputBase})`}
        value={input}
        onChange={setInput}
        placeholder={inputBase === 10 ? 'Enter a decimal number...' : `Enter a base-${inputBase} number...`}
        rows={2}
      />

      {results.length > 0 && (
        <div className="flex flex-col gap-2">
          {results
            .filter((r) => r.base !== inputBase)
            .map((r) => (
              <div key={r.base} className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 p-3">
                <span className="w-40 shrink-0 text-xs font-medium text-gray-500">{r.label}</span>
                <code className="flex-1 truncate font-mono text-sm text-gray-200">{r.value}</code>
                <CopyButton text={r.value} />
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
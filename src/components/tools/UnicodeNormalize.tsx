import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

type NormalizationForm = 'NFC' | 'NFD' | 'NFKC' | 'NFKD'

const FORMS: { id: NormalizationForm; label: string; description: string }[] = [
  { id: 'NFC', label: 'NFC', description: 'Canonical Decomposition, followed by Canonical Composition' },
  { id: 'NFD', label: 'NFD', description: 'Canonical Decomposition' },
  { id: 'NFKC', label: 'NFKC', description: 'Compatibility Decomposition, followed by Canonical Composition' },
  { id: 'NFKD', label: 'NFKD', description: 'Compatibility Decomposition' },
]

function normalize(input: string, form: NormalizationForm): string {
  try {
    return input.normalize(form)
  } catch {
    return 'Not supported'
  }
}

function getCodePoints(str: string): string {
  return [...str].map(c => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`).join(' ')
}

function getDiff(a: string, b: string): boolean {
  return a !== b
}

export default function UnicodeNormalize() {
  const [input, setInput] = useState('')
  const [results, setResults] = useState<Record<NormalizationForm, string> | null>(null)
  const [inputCodePoints, setInputCodePoints] = useState('')

  const normalizeAll = () => {
    const r: Record<NormalizationForm, string> = {
      NFC: normalize(input, 'NFC'),
      NFD: normalize(input, 'NFD'),
      NFKC: normalize(input, 'NFKC'),
      NFKD: normalize(input, 'NFKD'),
    }
    setResults(r)
    setInputCodePoints(getCodePoints(input))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Unicode Normalization</h2>
        <p className="text-sm text-gray-400">Compare all 4 Unicode normalization forms</p>
      </div>

      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Enter text with special characters (e.g. é, ﬁ, ², ℃)"
        rows={3}
      />

      <button
        onClick={normalizeAll}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Normalize
      </button>

      {inputCodePoints && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
          <span className="text-xs font-medium text-gray-400">Input Code Points: </span>
          <code className="text-xs font-mono text-gray-300">{inputCodePoints}</code>
        </div>
      )}

      {results && (
        <div className="space-y-2">
          {FORMS.map(form => {
            const value = results[form.id]
            const isDiff = getDiff(input, value)
            const codePoints = getCodePoints(value)
            return (
              <div key={form.id} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-teal-400">{form.id}</span>
                    {isDiff && <span className="text-xs text-yellow-400">different</span>}
                  </div>
                  <CopyButton text={value} />
                </div>
                <p className="text-xs text-gray-500 mb-2">{form.description}</p>
                <div className="text-lg text-gray-100 break-all mb-1">{value}</div>
                <code className="text-xs font-mono text-gray-400">{codePoints}</code>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
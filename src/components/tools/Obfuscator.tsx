import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'

interface ObfuscationPreset {
  name: string
  pattern: RegExp
  showFirst: number
  showLast: number
}

const presets: ObfuscationPreset[] = [
  { name: 'Email', pattern: /[\w.+-]+@[\w-]+\.[\w.]+/g, showFirst: 3, showLast: 0 },
  { name: 'Phone', pattern: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, showFirst: 3, showLast: 2 },
  { name: 'API Key', pattern: /(?:sk|pk|api[_-]?key)[_-][\w-]{8,}/gi, showFirst: 3, showLast: 4 },
  { name: 'Credit Card', pattern: /\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}/g, showFirst: 4, showLast: 4 },
  { name: 'IBAN', pattern: /[A-Z]{2}\d{2}[\s]?\d{4}[\s]?\d{4}[\s]?\d{4}[\s]?\d{0,2}/g, showFirst: 4, showLast: 2 },
  { name: 'IP Address', pattern: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, showFirst: 0, showLast: 0 },
]

function obfuscate(
  text: string,
  replacement: string,
  showFirst: number,
  showLast: number,
  selectedPresets: string[]
): string {
  let result = text
  for (const presetName of selectedPresets) {
    const preset = presets.find((p) => p.name === presetName)
    if (!preset) continue
    result = result.replace(preset.pattern, (match) => {
      const first = match.slice(0, showFirst || preset.showFirst)
      const last = match.slice(-(showLast || preset.showLast))
      const middle = match.slice(showFirst || preset.showFirst, showLast || preset.showLast ? -(showLast || preset.showLast) : undefined)
      return first + replacement.repeat(middle.length) + (showLast || preset.showLast ? last : '')
    })
  }
  return result
}

export default function Obfuscator() {
  const [input, setInput] = useState('')
  const [replacement, setReplacement] = useState('•')
  const [showFirst, setShowFirst] = useState(0)
  const [showLast, setShowLast] = useState(0)
  const [selectedPresets, setSelectedPresets] = useState<string[]>(['API Key', 'Email', 'Phone'])

  const output = useMemo(() => {
    if (!input) return ''
    return obfuscate(input, replacement, showFirst, showLast, selectedPresets)
  }, [input, replacement, showFirst, showLast, selectedPresets])

  const togglePreset = (name: string) => {
    setSelectedPresets((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Paste text containing secrets, emails, API keys..."
        rows={6}
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.name}
              onClick={() => togglePreset(p.name)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedPresets.includes(p.name)
                  ? 'bg-teal-400 text-gray-950'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Replacement:</span>
            <input
              type="text"
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              className="w-16 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200 text-center"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Show first:</span>
            <input
              type="number"
              value={showFirst}
              onChange={(e) => setShowFirst(parseInt(e.target.value) || 0)}
              className="w-16 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200 text-center"
              min="0"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Show last:</span>
            <input
              type="number"
              value={showLast}
              onChange={(e) => setShowLast(parseInt(e.target.value) || 0)}
              className="w-16 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200 text-center"
              min="0"
            />
          </div>
        </div>
      </div>

      <OutputPanel label="Obfuscated Output" value={output} rows={6} />

      <div className="text-xs text-gray-500">
        Select patterns to obfuscate. Override showFirst/showLast to customize per-match visibility (0 = use preset defaults).
      </div>
    </div>
  )
}
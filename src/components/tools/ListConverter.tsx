import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

type Operation = 'sort-asc' | 'sort-desc' | 'reverse' | 'shuffle' | 'lowercase' | 'uppercase' | 'trim' | 'unique' | 'number' | 'prefix' | 'suffix' | 'strip-numbers'

export default function ListConverter() {
  const [input, setInput] = useState('')
  const [operations, setOperations] = useState<Operation[]>([])
  const [prefix, setPrefix] = useState('')
  const [suffix, setSuffix] = useState('')
  const [separator, setSeparator] = useState('\n')

  const result = useMemo(() => {
    if (!input) return ''
    let lines = input.split('\n').filter((l) => l.trim() || operations.length > 0 ? true : false)
    const originalLines = input.split('\n')

    // If no operations, show trimmed lines
    if (operations.length === 0) {
      return originalLines.filter((l) => l.trim()).join(separator === '\\n' ? '\n' : separator)
    }

    // Process operations in order
    for (const op of operations) {
      switch (op) {
        case 'sort-asc':
          lines = [...lines].sort((a, b) => a.localeCompare(b))
          break
        case 'sort-desc':
          lines = [...lines].sort((a, b) => b.localeCompare(a))
          break
        case 'reverse':
          lines = [...lines].reverse()
          break
        case 'shuffle': {
          const arr = [...lines]
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[arr[i], arr[j]] = [arr[j], arr[i]]
          }
          lines = arr
          break
        }
        case 'lowercase':
          lines = lines.map((l) => l.toLowerCase())
          break
        case 'uppercase':
          lines = lines.map((l) => l.toUpperCase())
          break
        case 'trim':
          lines = lines.map((l) => l.trim()).filter(Boolean)
          break
        case 'unique':
          lines = [...new Set(lines)]
          break
        case 'number':
          lines = lines.map((l, i) => `${i + 1}. ${l}`)
          break
        case 'prefix':
          lines = lines.map((l) => `${prefix}${l}`)
          break
        case 'suffix':
          lines = lines.map((l) => `${l}${suffix}`)
          break
        case 'strip-numbers':
          lines = lines.map((l) => l.replace(/^\d+[\.\)\-]\s*/, ''))
          break
      }
    }

    return lines.join(separator === '\\n' ? '\n' : separator)
  }, [input, operations, prefix, suffix, separator])

  const allOps: { id: Operation; label: string }[] = [
    { id: 'sort-asc', label: 'Sort A→Z' },
    { id: 'sort-desc', label: 'Sort Z→A' },
    { id: 'reverse', label: 'Reverse' },
    { id: 'shuffle', label: 'Shuffle' },
    { id: 'lowercase', label: 'lowercase' },
    { id: 'uppercase', label: 'UPPERCASE' },
    { id: 'trim', label: 'Trim' },
    { id: 'unique', label: 'Unique' },
    { id: 'number', label: 'Number' },
    { id: 'prefix', label: 'Add Prefix' },
    { id: 'suffix', label: 'Add Suffix' },
    { id: 'strip-numbers', label: 'Strip #s' },
  ]

  const toggleOp = (op: Operation) => {
    setOperations((prev) =>
      prev.includes(op) ? prev.filter((o) => o !== op) : [...prev, op]
    )
  }

  const lineCount = input ? input.split('\n').filter((l) => l.trim()).length : 0

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label={`Input List (${lineCount} items)`}
        value={input}
        onChange={setInput}
        placeholder="One item per line..."
        rows={8}
      />

      <div className="flex flex-col gap-3">
        <div className="text-sm font-medium text-gray-300">Operations (apply in order)</div>
        <div className="flex flex-wrap gap-2">
          {allOps.map((op) => (
            <button
              key={op.id}
              onClick={() => toggleOp(op.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                operations.includes(op.id)
                  ? 'bg-teal-400 text-gray-950'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
              }`}
            >
              {op.label}
            </button>
          ))}
        </div>

        {operations.includes('prefix') && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Prefix:</span>
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-1 text-sm text-gray-200"
              placeholder="e.g. - "
            />
          </div>
        )}

        {operations.includes('suffix') && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Suffix:</span>
            <input
              type="text"
              value={suffix}
              onChange={(e) => setSuffix(e.target.value)}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-1 text-sm text-gray-200"
              placeholder="e.g. ;"
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Separator:</span>
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200"
          >
            <option value={'\n'}>New line</option>
            <option value={', '}>Comma</option>
            <option value={'; '}>Semicolon</option>
            <option value={' | '}>Pipe</option>
            <option value={'\t'}>Tab</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">Output</label>
          {result && <CopyButton text={result} />}
        </div>
        <textarea
          value={result}
          readOnly
          rows={8}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono"
        />
      </div>
    </div>
  )
}
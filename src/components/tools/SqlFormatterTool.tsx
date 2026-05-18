import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import { format as sqlFormat } from 'sql-formatter'

const dialects = [
  { value: 'sql', label: 'Standard SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'transactsql', label: 'TransactSQL' },
]

export default function SqlFormatterTool() {
  const [input, setInput] = useState('')
  const [dialect, setDialect] = useState('sql')
  const [indent, setIndent] = useState(2)
  const [uppercase, setUppercase] = useState(true)

  const output = useMemo(() => {
    if (!input) return ''
    try {
      return sqlFormat(input, {
        language: dialect as 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'transactsql',
        tabWidth: indent,
        keywordCase: uppercase ? 'upper' : 'preserve',
      })
    } catch (e) {
      return `Error: ${(e as Error).message}`
    }
  }, [input, dialect, indent, uppercase])

  const isError = output.startsWith('Error:')

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Dialect:</span>
          <select
            value={dialect}
            onChange={(e) => setDialect(e.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200"
          >
            {dialects.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Indent:</span>
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={uppercase}
            onChange={(e) => setUppercase(e.target.checked)}
            className="rounded border-gray-700"
          />
          <span className="text-sm text-gray-300">Uppercase keywords</span>
        </label>
      </div>

      <InputPanel
        label="SQL Input"
        value={input}
        onChange={setInput}
        placeholder="SELECT * FROM users WHERE id = 1;"
        rows={8}
      />

      <OutputPanel label="Formatted SQL" value={output} rows={10} />

      {isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {output}
        </div>
      )}
    </div>
  )
}
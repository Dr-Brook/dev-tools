import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

function flattenObject(obj: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {}
  if (obj === null || obj === undefined) {
    result[prefix || 'value'] = String(obj)
    return result
  }
  if (typeof obj !== 'object') {
    result[prefix || 'value'] = String(obj)
    return result
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, i) => {
      const key = prefix ? `${prefix}[${i}]` : `[${i}]`
      Object.assign(result, flattenObject(item, key))
    })
    return result
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k
    Object.assign(result, flattenObject(v, key))
  }
  return result
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export default function JsonCsv() {
  const [input, setInput] = useState('')

  const result = useMemo(() => {
    if (!input) return { csv: '', error: '' }
    try {
      const parsed = JSON.parse(input)
      if (!Array.isArray(parsed)) {
        return { csv: '', error: 'Input must be a JSON array of objects' }
      }
      if (parsed.length === 0) {
        return { csv: '', error: 'Array is empty' }
      }

      const flatRows = parsed.map((item) => flattenObject(item))
      const headers = [...new Set(flatRows.flatMap((row) => Object.keys(row)))]

      const csvLines = [
        headers.map(escapeCSV).join(','),
        ...flatRows.map((row) => headers.map((h) => escapeCSV(row[h] ?? '')).join(',')),
      ]

      return { csv: csvLines.join('\n'), error: '' }
    } catch (e) {
      return { csv: '', error: (e as Error).message }
    }
  }, [input])

  const downloadCSV = () => {
    if (!result.csv) return
    const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'data.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="JSON Array"
        value={input}
        onChange={setInput}
        placeholder='[{"name": "Alice", "age": 30}, {"name": "Bob", "age": 25}]'
        rows={8}
      />

      {result.error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {result.error}
        </div>
      )}

      {result.csv && (
        <>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-300">CSV Output</label>
              <CopyButton text={result.csv} />
            </div>
            <textarea
              value={result.csv}
              readOnly
              rows={8}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-100 font-mono"
            />
          </div>

          <button
            onClick={downloadCSV}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
          >
            Download CSV
          </button>

          <div className="text-xs text-gray-500">
            Nested objects are flattened using dot notation. Arrays use bracket indexing.
          </div>
        </>
      )}
    </div>
  )
}
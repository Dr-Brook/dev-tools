import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'

interface DiffResult {
  path: string
  type: 'added' | 'removed' | 'changed'
  oldValue?: unknown
  newValue?: unknown
}

function deepDiff(
  obj1: unknown,
  obj2: unknown,
  path: string = ''
): DiffResult[] {
  const results: DiffResult[] = []

  if (obj1 === obj2) return results

  if (typeof obj1 !== typeof obj2 || obj1 === null || obj2 === null ||
      typeof obj1 !== 'object' || typeof obj2 !== 'object') {
    if (obj1 === undefined) {
      results.push({ path, type: 'added', newValue: obj2 })
    } else if (obj2 === undefined) {
      results.push({ path, type: 'removed', oldValue: obj1 })
    } else {
      results.push({ path, type: 'changed', oldValue: obj1, newValue: obj2 })
    }
    return results
  }

  if (Array.isArray(obj1) !== Array.isArray(obj2)) {
    results.push({ path, type: 'changed', oldValue: obj1, newValue: obj2 })
    return results
  }

  const allKeys = new Set([...Object.keys(obj1 as object), ...Object.keys(obj2 as object)])

  for (const key of allKeys) {
    const val1 = (obj1 as Record<string, unknown>)?.[key]
    const val2 = (obj2 as Record<string, unknown>)?.[key]
    const subPath = path ? `${path}.${key}` : key
    results.push(...deepDiff(val1, val2, subPath))
  }

  return results
}

export default function JsonDiff() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')

  const result = useMemo(() => {
    if (!left && !right) return { diffs: [], error: '' }
    try {
      const obj1 = left ? JSON.parse(left) : {}
      const obj2 = right ? JSON.parse(right) : {}
      const diffs = deepDiff(obj1, obj2)
      return { diffs, error: '' }
    } catch (e) {
      return { diffs: [], error: (e as Error).message }
    }
  }, [left, right])

  const added = result.diffs.filter((d) => d.type === 'added')
  const removed = result.diffs.filter((d) => d.type === 'removed')
  const changed = result.diffs.filter((d) => d.type === 'changed')

  const formatValue = (v: unknown) => {
    if (typeof v === 'string') return `"${v}"`
    if (v === null) return 'null'
    if (v === undefined) return 'undefined'
    return JSON.stringify(v)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputPanel
          label="JSON A (original)"
          value={left}
          onChange={setLeft}
          placeholder="Paste first JSON here..."
          rows={10}
        />
        <InputPanel
          label="JSON B (modified)"
          value={right}
          onChange={setRight}
          placeholder="Paste second JSON here..."
          rows={10}
        />
      </div>

      {result.error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {result.error}
        </div>
      )}

      {result.diffs.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-4 text-sm">
            <span className="text-green-400">+{added.length} added</span>
            <span className="text-red-400">-{removed.length} removed</span>
            <span className="text-amber-400">~{changed.length} changed</span>
          </div>

          <div className="flex flex-col gap-1">
            {added.map((d, i) => (
              <div key={`a-${i}`} className="flex items-start gap-2 rounded-lg bg-green-500/10 px-3 py-2 text-sm">
                <span className="text-green-400">+</span>
                <span className="text-green-300 font-mono text-xs">{d.path}</span>
                <span className="text-gray-500">:</span>
                <span className="text-green-200 font-mono text-xs">{formatValue(d.newValue)}</span>
              </div>
            ))}
            {removed.map((d, i) => (
              <div key={`r-${i}`} className="flex items-start gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm">
                <span className="text-red-400">-</span>
                <span className="text-red-300 font-mono text-xs">{d.path}</span>
                <span className="text-gray-500">:</span>
                <span className="text-red-200 font-mono text-xs">{formatValue(d.oldValue)}</span>
              </div>
            ))}
            {changed.map((d, i) => (
              <div key={`c-${i}`} className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-sm">
                <span className="text-amber-400">~</span>
                <span className="text-amber-300 font-mono text-xs">{d.path}</span>
                <span className="text-gray-500">:</span>
                <span className="text-red-300 font-mono text-xs line-through">{formatValue(d.oldValue)}</span>
                <span className="text-gray-500">→</span>
                <span className="text-green-300 font-mono text-xs">{formatValue(d.newValue)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {left && right && result.diffs.length === 0 && !result.error && (
        <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-3 text-sm text-teal-400">
          ✅ JSON objects are identical
        </div>
      )}
    </div>
  )
}
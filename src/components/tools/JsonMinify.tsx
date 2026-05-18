import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

export default function JsonMinify() {
  const [input, setInput] = useState('')

  const result = useMemo(() => {
    if (!input) return { output: '', originalSize: 0, minifiedSize: 0, reduction: 0 }
    try {
      const parsed = JSON.parse(input)
      const originalSize = new Blob([input]).size
      const minified = JSON.stringify(parsed)
      const minifiedSize = new Blob([minified]).size
      const reduction = originalSize > 0 ? Math.round(((originalSize - minifiedSize) / originalSize) * 100) : 0
      return { output: minified, originalSize, minifiedSize, reduction }
    } catch (e) {
      return { output: `Error: ${(e as Error).message}`, originalSize: 0, minifiedSize: 0, reduction: 0 }
    }
  }, [input])

  const isError = result.output.startsWith('Error:')

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Formatted JSON"
        value={input}
        onChange={setInput}
        placeholder='Paste formatted JSON here, e.g. {"key": "value"}'
        rows={10}
      />

      {!isError && result.originalSize > 0 && (
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500">Original</span>
            <span className="font-mono text-gray-200">{formatSize(result.originalSize)}</span>
          </div>
          <span className="text-gray-600">→</span>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500">Minified</span>
            <span className="font-mono text-gray-200">{formatSize(result.minifiedSize)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500">Reduction</span>
            <span className="font-mono text-teal-400">{result.reduction}%</span>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">Minified JSON</label>
          {result.output && !isError && <CopyButton text={result.output} />}
        </div>
        <textarea
          value={result.output}
          readOnly
          rows={6}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-100 font-mono"
        />
      </div>

      {isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {result.output}
        </div>
      )}
    </div>
  )
}
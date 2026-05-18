import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import { computeDiff, diffStats, type DiffLine } from '../../lib/diff'

type ViewMode = 'unified' | 'side-by-side'

export default function DiffChecker() {
  const [oldText, setOldText] = useState('')
  const [newText, setNewText] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('unified')

  const result = useMemo(() => {
    if (!oldText && !newText) return null
    const lines = computeDiff(oldText, newText)
    const stats = diffStats(lines)
    return { lines, stats }
  }, [oldText, newText])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-400">View:</span>
        <div className="flex gap-1 rounded-lg bg-gray-900 p-1">
          <button
            onClick={() => setViewMode('unified')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              viewMode === 'unified' ? 'bg-gray-800 text-teal-400' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Unified
          </button>
          <button
            onClick={() => setViewMode('side-by-side')}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              viewMode === 'side-by-side' ? 'bg-gray-800 text-teal-400' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Side by Side
          </button>
        </div>
      </div>

      {viewMode === 'side-by-side' ? (
        <div className="grid grid-cols-2 gap-4">
          <InputPanel label="Original" value={oldText} onChange={setOldText} placeholder="Paste original text..." rows={10} />
          <InputPanel label="Modified" value={newText} onChange={setNewText} placeholder="Paste modified text..." rows={10} />
        </div>
      ) : (
        <>
          <InputPanel label="Original" value={oldText} onChange={setOldText} placeholder="Paste original text..." rows={5} />
          <InputPanel label="Modified" value={newText} onChange={setNewText} placeholder="Paste modified text..." rows={5} />
        </>
      )}

      {result && (
        <>
          {/* Stats */}
          <div className="flex gap-4 text-sm">
            <span className="text-green-400">+{result.stats.added} added</span>
            <span className="text-red-400">-{result.stats.removed} removed</span>
            <span className="text-gray-500">{result.stats.unchanged} unchanged</span>
          </div>

          {/* Diff output */}
          {viewMode === 'unified' ? (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-xs overflow-x-auto max-h-96 overflow-y-auto">
              {result.lines.map((line, i) => (
                <DiffLineRow key={i} line={line} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-xs max-h-96 overflow-y-auto">
                {result.lines
                  .filter((l) => l.type !== 'added')
                  .map((line, i) => (
                    <DiffLineRow key={i} line={line} />
                  ))}
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-xs max-h-96 overflow-y-auto">
                {result.lines
                  .filter((l) => l.type !== 'removed')
                  .map((line, i) => (
                    <DiffLineRow key={i} line={line} />
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function DiffLineRow({ line }: { line: DiffLine }) {
  const bgClass =
    line.type === 'added'
      ? 'bg-green-500/10 text-green-300'
      : line.type === 'removed'
        ? 'bg-red-500/10 text-red-300'
        : 'text-gray-400'

  const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '

  return (
    <div className={`${bgClass} px-1 whitespace-pre`}>
      <span className="text-gray-600 w-8 inline-block text-right mr-2">
        {line.lineNumberOld ?? ''}
      </span>
      <span className="text-gray-600 w-8 inline-block text-right mr-2">
        {line.lineNumberNew ?? ''}
      </span>
      <span>{prefix}</span> {line.content}
    </div>
  )
}
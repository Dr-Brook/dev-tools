import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

interface BenchmarkResult {
  label: string
  opsPerSec: number
  avgTime: number
  minTime: number
  maxTime: number
}

function runBenchmark(code: string, iterations: number): BenchmarkResult | string {
  try {
    // Use Function constructor — works on HTTP, no eval needed
    const fn = new Function(code)
    // Warmup
    for (let i = 0; i < Math.min(100, iterations / 10); i++) fn()
    
    const times: number[] = []
    for (let i = 0; i < iterations; i++) {
      const start = performance.now()
      fn()
      times.push(performance.now() - start)
    }
    
    const avg = times.reduce((a, b) => a + b, 0) / times.length
    const min = Math.min(...times)
    const max = Math.max(...times)
    const opsPerSec = 1000 / avg
    
    return {
      label: '',
      opsPerSec,
      avgTime: avg,
      minTime: min,
      maxTime: max,
    }
  } catch (e) {
    return `Error: ${(e as Error).message}`
  }
}

function formatNumber(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`
  return n.toFixed(2)
}

export default function BenchmarkBuilder() {
  const [snippets, setSnippets] = useState<{ label: string; code: string }[]>([
    { label: 'Snippet A', code: '' },
    { label: 'Snippet B', code: '' },
  ])
  const [iterations, setIterations] = useState(10000)
  const [results, setResults] = useState<(BenchmarkResult & { label: string })[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [running, setRunning] = useState(false)

  const addSnippet = () => {
    setSnippets(prev => [...prev, { label: `Snippet ${String.fromCharCode(65 + prev.length)}`, code: '' }])
  }

  const removeSnippet = (index: number) => {
    if (snippets.length <= 2) return
    setSnippets(prev => prev.filter((_, i) => i !== index))
  }

  const updateSnippet = (index: number, field: 'label' | 'code', value: string) => {
    setSnippets(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s))
  }

  const runAll = () => {
    setRunning(true)
    setResults([])
    setErrors([])

    // Use setTimeout to allow UI update
    setTimeout(() => {
      const newResults: (BenchmarkResult & { label: string })[] = []
      const newErrors: string[] = []

      snippets.forEach((s) => {
        const result = runBenchmark(s.code, iterations)
        if (typeof result === 'string') {
          newErrors.push(`${s.label}: ${result}`)
        } else {
          newResults.push({ ...result, label: s.label })
        }
      })

      setResults(newResults.sort((a, b) => b.opsPerSec - a.opsPerSec))
      setErrors(newErrors)
      setRunning(false)
    }, 50)
  }

  const maxOps = results.length > 0 ? results[0].opsPerSec : 1

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Benchmark Builder</h2>
        <p className="text-sm text-gray-400">Compare JavaScript code performance — runs client-side</p>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-300">Iterations:</label>
        <select
          value={iterations}
          onChange={(e) => setIterations(Number(e.target.value))}
          className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
        >
          <option value={1000}>1,000</option>
          <option value={10000}>10,000</option>
          <option value={100000}>100,000</option>
          <option value={1000000}>1,000,000</option>
        </select>
      </div>

      {snippets.map((snippet, i) => (
        <div key={i} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              value={snippet.label}
              onChange={(e) => updateSnippet(i, 'label', e.target.value)}
              className="flex-1 bg-transparent text-sm font-medium text-teal-400 border-0 focus:ring-0 p-0"
            />
            {snippets.length > 2 && (
              <button
                onClick={() => removeSnippet(i)}
                className="text-xs text-gray-500 hover:text-red-400"
              >
                Remove
              </button>
            )}
          </div>
          <textarea
            value={snippet.code}
            onChange={(e) => updateSnippet(i, 'code', e.target.value)}
            placeholder="Enter JS code to benchmark..."
            rows={3}
            className="w-full rounded-lg bg-gray-950 border border-gray-800 p-3 text-sm font-mono text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
      ))}

      <div className="flex gap-2">
        <button
          onClick={addSnippet}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          + Add Snippet
        </button>
        <button
          onClick={runAll}
          disabled={running}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
        >
          {running ? 'Running...' : 'Run Benchmark'}
        </button>
      </div>

      {errors.length > 0 && (
        <div className="space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-sm text-red-400">{err}</p>
          ))}
        </div>
      )}

      {results.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="text-sm font-semibold text-teal-400 mb-3">Results</h3>
          <div className="space-y-3">
            {results.map((r, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-200">
                    {r.label} {i === 0 && results.length > 1 && <span className="text-teal-400 text-xs">⚡ Fastest</span>}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-teal-400">{formatNumber(r.opsPerSec)} ops/s</span>
                    <CopyButton text={`${r.opsPerSec.toFixed(2)} ops/sec`} />
                  </div>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div
                    className="bg-teal-400 rounded-full h-2 transition-all"
                    style={{ width: `${(r.opsPerSec / maxOps) * 100}%` }}
                  />
                </div>
                <div className="flex gap-4 text-xs text-gray-500 mt-1">
                  <span>Avg: {r.avgTime.toFixed(4)}ms</span>
                  <span>Min: {r.minTime.toFixed(4)}ms</span>
                  <span>Max: {r.maxTime.toFixed(4)}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
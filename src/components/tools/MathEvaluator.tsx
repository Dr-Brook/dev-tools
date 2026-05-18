import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'

function evaluate(expr: string): string {
  let sanitized = expr.trim()
  if (!sanitized) return ''

  // Replace common math symbols
  sanitized = sanitized
    .replace(/π|pi/g, `(${Math.PI})`)
    .replace(/\be\b(?!\w)/g, `(${Math.E})`)
    .replace(/\bsqrt\s*\(/gi, 'Math.sqrt(')
    .replace(/\bsin\s*\(/gi, 'Math.sin(')
    .replace(/\bcos\s*\(/gi, 'Math.cos(')
    .replace(/\btan\s*\(/gi, 'Math.tan(')
    .replace(/\babs\s*\(/gi, 'Math.abs(')
    .replace(/\blog\s*\(/gi, 'Math.log10(')
    .replace(/\bln\s*\(/gi, 'Math.log(')
    .replace(/\^/g, '**')

  // Validate: only allow numbers, operators, Math methods, parentheses, whitespace
  if (!/^[0-9+\-*/().%\s,Math.sqrtsincostanabslogpowepiePIE*]+$/.test(sanitized)) {
    throw new Error('Invalid characters in expression')
  }

  try {
    const result = new Function(`"use strict"; return (${sanitized})`)()
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('Result is not a valid number')
    }
    return String(parseFloat(result.toPrecision(12)))
  } catch {
    throw new Error('Could not evaluate expression')
  }
}

export default function MathEvaluator() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([])

  const calculate = () => {
    try {
      const res = evaluate(input)
      setResult(res)
      setError('')
      setHistory(prev => [{ expr: input, result: res }, ...prev.slice(0, 19)])
    } catch (e) {
      setError((e as Error).message)
      setResult('')
    }
  }

  const insertFunc = (func: string) => {
    setInput(prev => prev + func)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Math Evaluator</h2>
        <p className="text-sm text-gray-400">Evaluate mathematical expressions with functions</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['sin(', 'cos(', 'tan(', 'sqrt(', 'abs(', 'log(', 'ln(', '^', 'pi', 'e'].map(f => (
          <button
            key={f}
            onClick={() => insertFunc(f === 'pi' ? 'pi' : f === 'e' ? 'e' : f)}
            className="rounded bg-gray-800 px-2.5 py-1 text-xs font-mono text-gray-300 hover:bg-gray-700 hover:text-gray-100 transition-colors"
          >
            {f}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <InputPanel
          label="Expression"
          value={input}
          onChange={setInput}
          placeholder="e.g. sqrt(2)^2 + sin(pi/4)"
          rows={2}
          className="flex-1"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={calculate}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Calculate
        </button>
        <button
          onClick={() => { setInput(''); setResult(''); setError('') }}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Clear
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {result && (
        <OutputPanel label="Result" value={result} />
      )}

      {history.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">History</h3>
          <div className="space-y-1">
            {history.map((h, i) => (
              <button
                key={i}
                onClick={() => { setInput(h.expr); setResult(h.result) }}
                className="w-full flex items-center justify-between gap-3 rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 text-left hover:border-gray-700 transition-colors"
              >
                <code className="text-sm text-gray-400 truncate">{h.expr}</code>
                <code className="text-sm text-teal-400 shrink-0">= {h.result}</code>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
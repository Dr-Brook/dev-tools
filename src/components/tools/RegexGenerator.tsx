import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface MatchExample {
  text: string
  shouldMatch: boolean
  matches: boolean
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function generateRegex(
  positives: string[],
  negatives: string[]
): { pattern: string; examples: MatchExample[] } | null {
  if (positives.length === 0) return null

  let pattern = ''

  if (negatives.length === 0) {
    pattern = positives.map(p => escapeRegex(p)).join('|')
  } else {
    if (positives.every(p => /^\d+$/.test(p)) && !negatives.every(n => /^\d+$/.test(n))) {
      pattern = '\\d+'
    } else if (positives.every(p => /^[a-zA-Z]+$/.test(p)) && !negatives.every(n => /^[a-zA-Z]+$/.test(n))) {
      pattern = '[a-zA-Z]+'
    } else if (positives.every(p => /^[\w.-]+@[\w.-]+\.\w+$/.test(p)) && !negatives.every(n => /^[\w.-]+@[\w.-]+\.\w+$/.test(n))) {
      pattern = '[\\w.-]+@[\\w.-]+\\.\\w+'
    } else if (positives.every(p => /^https?:\/\//.test(p)) && !negatives.every(n => /^https?:\/\//.test(n))) {
      pattern = 'https?://[\\w./-]+'
    } else {
      pattern = positives.map(p => escapeRegex(p)).join('|')
    }
  }

  let regex: RegExp
  try {
    regex = new RegExp(pattern)
  } catch {
    return { pattern, examples: [] }
  }

  const examples: MatchExample[] = [
    ...positives.map(text => ({
      text,
      shouldMatch: true,
      matches: regex.test(text),
    })),
    ...negatives.map(text => ({
      text,
      shouldMatch: false,
      matches: regex.test(text),
    })),
  ]

  return { pattern, examples }
}

function findSuggestions(positives: string[]): string[] {
  const suggestions: string[] = []
  if (positives.every(p => /^\d+$/.test(p))) suggestions.push('\\d+')
  if (positives.every(p => /^[a-zA-Z]+$/.test(p))) suggestions.push('[a-zA-Z]+')
  if (positives.every(p => /^[\w.-]+@[\w.-]+\.\w+$/.test(p))) suggestions.push('[\\w.-]+@[\\w.-]+\\.\\w+')
  if (positives.every(p => /^https?:\/\//.test(p))) suggestions.push('https?://[\\w./-]+')
  if (positives.every(p => /^\d{1,3}(\.\d{1,3}){3}$/.test(p))) suggestions.push('\\d{1,3}(\\.\\d{1,3}){3}')
  const lengths = new Set(positives.map(p => p.length))
  if (lengths.size === 1) suggestions.push(`^.{${[...lengths][0]}}$`)
  return suggestions
}

export default function RegexGenerator() {
  const [posInput, setPosInput] = useState('')
  const [negInput, setNegInput] = useState('')
  const [result, setResult] = useState<{ pattern: string; examples: MatchExample[] } | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])

  const generate = () => {
    const positives = posInput.split('\n').map(s => s.trim()).filter(Boolean)
    const negatives = negInput.split('\n').map(s => s.trim()).filter(Boolean)
    setResult(generateRegex(positives, negatives))
    setSuggestions(findSuggestions(positives))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Regex Generator</h2>
        <p className="text-sm text-gray-400">Generate regex patterns from example strings</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InputPanel
          label="Should Match (one per line)"
          value={posInput}
          onChange={setPosInput}
          placeholder={"test@example.com\nadmin@company.org"}
          rows={6}
        />
        <InputPanel
          label="Should NOT Match (one per line)"
          value={negInput}
          onChange={setNegInput}
          placeholder={"not an email\nmissing@"}
          rows={6}
        />
      </div>

      <button
        onClick={generate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Generate Regex
      </button>

      {result && (
        <>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-300">Generated Pattern</span>
              <CopyButton text={`/${result.pattern}/`} />
            </div>
            <code className="text-xl font-mono text-teal-400">/{result.pattern}/</code>
          </div>

          {suggestions.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-300 mb-2 block">Alternative Patterns</span>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s, i) => (
                  <code key={i} className="rounded-lg bg-gray-800 px-3 py-1.5 text-sm font-mono text-teal-300">
                    /{s}/
                  </code>
                ))}
              </div>
            </div>
          )}

          {result.examples.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-300 mb-2 block">Test Results</span>
              <div className="space-y-1">
                {result.examples.map((ex, i) => (
                  <div key={i} className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                    ex.shouldMatch === ex.matches
                      ? 'border-green-500/30 bg-green-500/5'
                      : 'border-red-500/30 bg-red-500/5'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${ex.matches ? 'text-green-400' : 'text-red-400'}`}>
                        {ex.matches ? '✓' : '✗'}
                      </span>
                      <code className="text-sm text-gray-200 font-mono">{ex.text}</code>
                    </div>
                    <span className="text-xs text-gray-500">{ex.shouldMatch ? 'should match' : 'should not match'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
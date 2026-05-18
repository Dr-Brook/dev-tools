import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'

interface Analysis {
  length: number
  entropy: number
  charsetSize: number
  hasLower: boolean
  hasUpper: boolean
  hasDigit: boolean
  hasSymbol: boolean
  hasSpace: boolean
  crackTimeOnline: string
  crackTimeOffline: string
  score: number
  scoreLabel: string
  scoreColor: string
  suggestions: string[]
}

function analyzePassword(pw: string): Analysis {
  if (!pw) {
    return {
      length: 0, entropy: 0, charsetSize: 0,
      hasLower: false, hasUpper: false, hasDigit: false, hasSymbol: false, hasSpace: false,
      crackTimeOnline: '—', crackTimeOffline: '—',
      score: 0, scoreLabel: '—', scoreColor: 'text-gray-500',
      suggestions: ['Enter a password to analyze'],
    }
  }

  const hasLower = /[a-z]/.test(pw)
  const hasUpper = /[A-Z]/.test(pw)
  const hasDigit = /[0-9]/.test(pw)
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(pw)
  const hasSpace = /\s/.test(pw)

  let charsetSize = 0
  if (hasLower) charsetSize += 26
  if (hasUpper) charsetSize += 26
  if (hasDigit) charsetSize += 10
  if (hasSymbol) charsetSize += 33
  if (hasSpace) charsetSize += 1
  if (charsetSize === 0) charsetSize = 26 // fallback

  const entropy = Math.round(pw.length * Math.log2(charsetSize) * 10) / 10

  // Online: 1000 guesses/sec, Offline: 10B guesses/sec (GPU)
  const onlineGuessesPerSec = 1000
  const offlineGuessesPerSec = 10_000_000_000
  const totalCombinations = Math.pow(charsetSize, pw.length)

  const onlineSeconds = totalCombinations / onlineGuessesPerSec / 2 // average case
  const offlineSeconds = totalCombinations / offlineGuessesPerSec / 2

  const formatTime = (seconds: number): string => {
    if (!isFinite(seconds) || seconds > 1e20) return 'Centuries+'
    if (seconds < 1) return 'Instant'
    if (seconds < 60) return `${Math.round(seconds)} seconds`
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`
    if (seconds < 86400 * 365) return `${Math.round(seconds / 86400)} days`
    if (seconds < 86400 * 365 * 100) return `${Math.round(seconds / (86400 * 365))} years`
    if (seconds < 86400 * 365 * 1e6) return `${Math.round(seconds / (86400 * 365 * 1000))}K years`
    if (seconds < 86400 * 365 * 1e9) return `${(seconds / (86400 * 365 * 1e6)).toFixed(1)}M years`
    return `${(seconds / (86400 * 365 * 1e9)).toFixed(1)}B+ years`
  }

  // Score 0-5
  let score: number
  if (entropy < 28) score = 0
  else if (entropy < 36) score = 1
  else if (entropy < 60) score = 2
  else if (entropy < 80) score = 3
  else if (entropy < 100) score = 4
  else score = 5

  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong', 'Excellent']
  const colors = ['text-red-400', 'text-orange-400', 'text-yellow-400', 'text-green-400', 'text-teal-400', 'text-emerald-400']

  const suggestions: string[] = []
  if (pw.length < 12) suggestions.push('Use at least 12 characters')
  if (pw.length < 16) suggestions.push('16+ characters is recommended for strong security')
  if (!hasLower) suggestions.push('Add lowercase letters')
  if (!hasUpper) suggestions.push('Add uppercase letters')
  if (!hasDigit) suggestions.push('Add numbers')
  if (!hasSymbol) suggestions.push('Add special characters (!@#$%...)')
  if (/(.)\1{2,}/.test(pw)) suggestions.push('Avoid repeated characters')
  if (/^[a-zA-Z]+/.test(pw) && pw.length < 16) suggestions.push('Avoid dictionary words or common patterns')

  return {
    length: pw.length,
    entropy,
    charsetSize,
    hasLower, hasUpper, hasDigit, hasSymbol, hasSpace,
    crackTimeOnline: formatTime(onlineSeconds),
    crackTimeOffline: formatTime(offlineSeconds),
    score,
    scoreLabel: labels[score],
    scoreColor: colors[score],
    suggestions,
  }
}

function ProgressBar({ score }: { score: number }) {
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-teal-500', 'bg-emerald-500']
  return (
    <div className="flex gap-1">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`h-2 flex-1 rounded-full ${i <= score ? colors[score] : 'bg-gray-700'} transition-colors`}
        />
      ))}
    </div>
  )
}

export default function PasswordAnalyzer() {
  const [password, setPassword] = useState('')
  const analysis = useMemo(() => analyzePassword(password), [password])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Password"
        value={password}
        onChange={setPassword}
        placeholder="Enter password to analyze..."
        rows={3}
      />

      {password && (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className={`text-lg font-bold ${analysis.scoreColor}`}>
                {analysis.scoreLabel}
              </span>
              <span className="text-sm text-gray-400">
                {analysis.entropy} bits of entropy
              </span>
            </div>
            <ProgressBar score={analysis.score} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="text-xs text-gray-500">Length</div>
              <div className="text-lg font-semibold text-gray-200">{analysis.length}</div>
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="text-xs text-gray-500">Charset Size</div>
              <div className="text-lg font-semibold text-gray-200">{analysis.charsetSize}</div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="mb-2 text-sm font-medium text-gray-300">Character Classes</h3>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Lowercase', active: analysis.hasLower },
                { label: 'Uppercase', active: analysis.hasUpper },
                { label: 'Numbers', active: analysis.hasDigit },
                { label: 'Symbols', active: analysis.hasSymbol },
                { label: 'Spaces', active: analysis.hasSpace },
              ].map(({ label, active }) => (
                <span
                  key={label}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    active ? 'bg-teal-400/20 text-teal-400' : 'bg-gray-800 text-gray-600'
                  }`}
                >
                  {active ? '✓' : '✗'} {label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="mb-2 text-sm font-medium text-gray-300">Estimated Crack Time</h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Online (1K/sec)</span>
                <span className="text-sm font-medium text-gray-200">{analysis.crackTimeOnline}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Offline (10B/sec GPU)</span>
                <span className="text-sm font-medium text-gray-200">{analysis.crackTimeOffline}</span>
              </div>
            </div>
          </div>

          {analysis.suggestions.length > 0 && (
            <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
              <h3 className="mb-2 text-sm font-medium text-blue-400">Suggestions</h3>
              <ul className="flex flex-col gap-1">
                {analysis.suggestions.map((s, i) => (
                  <li key={i} className="text-sm text-blue-300">• {s}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  )
}
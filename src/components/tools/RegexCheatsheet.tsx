import { useState } from 'react'

interface RegexPattern {
  pattern: string
  description: string
  category: string
}

const PATTERNS: RegexPattern[] = [
  // Character Classes
  { pattern: '.', description: 'Any character except newline', category: 'Character Classes' },
  { pattern: '\\d', description: 'Digit [0-9]', category: 'Character Classes' },
  { pattern: '\\D', description: 'Non-digit [^0-9]', category: 'Character Classes' },
  { pattern: '\\w', description: 'Word character [a-zA-Z0-9_]', category: 'Character Classes' },
  { pattern: '\\W', description: 'Non-word character', category: 'Character Classes' },
  { pattern: '\\s', description: 'Whitespace', category: 'Character Classes' },
  { pattern: '\\S', description: 'Non-whitespace', category: 'Character Classes' },
  { pattern: '[abc]', description: 'Any of a, b, or c', category: 'Character Classes' },
  { pattern: '[^abc]', description: 'Not a, b, or c', category: 'Character Classes' },
  { pattern: '[a-z]', description: 'Range a to z', category: 'Character Classes' },
  // Anchors
  { pattern: '^', description: 'Start of string', category: 'Anchors' },
  { pattern: '$', description: 'End of string', category: 'Anchors' },
  { pattern: '\\b', description: 'Word boundary', category: 'Anchors' },
  { pattern: '\\B', description: 'Non-word boundary', category: 'Anchors' },
  // Quantifiers
  { pattern: '*', description: '0 or more', category: 'Quantifiers' },
  { pattern: '+', description: '1 or more', category: 'Quantifiers' },
  { pattern: '?', description: '0 or 1 (optional)', category: 'Quantifiers' },
  { pattern: '{n}', description: 'Exactly n times', category: 'Quantifiers' },
  { pattern: '{n,}', description: 'n or more times', category: 'Quantifiers' },
  { pattern: '{n,m}', description: 'Between n and m times', category: 'Quantifiers' },
  // Groups
  { pattern: '(abc)', description: 'Capture group', category: 'Groups & References' },
  { pattern: '(?:abc)', description: 'Non-capturing group', category: 'Groups & References' },
  { pattern: '(?=abc)', description: 'Positive lookahead', category: 'Groups & References' },
  { pattern: '(?!abc)', description: 'Negative lookahead', category: 'Groups & References' },
  { pattern: '(?<=abc)', description: 'Positive lookbehind', category: 'Groups & References' },
  { pattern: '(?<!abc)', description: 'Negative lookbehind', category: 'Groups & References' },
  { pattern: '\\1', description: 'Backreference to group 1', category: 'Groups & References' },
  { pattern: '(?<name>abc)', description: 'Named capture group', category: 'Groups & References' },
  // Flags
  { pattern: 'g', description: 'Global (all matches)', category: 'Flags' },
  { pattern: 'i', description: 'Case insensitive', category: 'Flags' },
  { pattern: 'm', description: 'Multiline', category: 'Flags' },
  { pattern: 's', description: 'Dot matches newline', category: 'Flags' },
  // Escaping
  { pattern: '\\\\', description: 'Escaped backslash', category: 'Escape Sequences' },
  { pattern: '\\.', description: 'Escaped dot (literal .)', category: 'Escape Sequences' },
  { pattern: '\\(', description: 'Escaped parenthesis', category: 'Escape Sequences' },
  { pattern: '\\[', description: 'Escaped bracket', category: 'Escape Sequences' },
  // Special
  { pattern: '|', description: 'Alternation (OR)', category: 'Special' },
  { pattern: '\\n', description: 'Newline', category: 'Special' },
  { pattern: '\\t', description: 'Tab', category: 'Special' },
]

const CATEGORIES = [...new Set(PATTERNS.map(p => p.category))]

export default function RegexCheatsheet() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [regexInput, setRegexInput] = useState('')
  const [testString, setTestString] = useState('')
  const [insertIndex, setInsertIndex] = useState(0)

  const filtered = PATTERNS.filter(p => {
    const matchSearch = !search || p.pattern.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase())
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory
    return matchSearch && matchCategory
  })

  let matchResult: { text: string; matched: boolean }[] = []
  let matchError = ''
  try {
    if (regexInput) {
      const re = new RegExp(regexInput, 'g')
      let lastIndex = 0
      const matches = [...testString.matchAll(re)]
      for (const m of matches) {
        if (m.index > lastIndex) {
          matchResult.push({ text: testString.slice(lastIndex, m.index), matched: false })
        }
        matchResult.push({ text: m[0], matched: true })
        lastIndex = m.index + m[0].length
      }
      if (lastIndex < testString.length) {
        matchResult.push({ text: testString.slice(lastIndex), matched: false })
      }
    }
  } catch {
    matchError = 'Invalid regex'
  }

  const insertPattern = (pattern: string) => {
    const before = regexInput.slice(0, insertIndex)
    const after = regexInput.slice(insertIndex)
    setRegexInput(before + pattern + after)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Regex Cheatsheet</h2>
        <p className="text-sm text-gray-400">Reference with live testing</p>
      </div>

      {/* Live test area */}
      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={regexInput}
          onChange={(e) => setRegexInput(e.target.value)}
          onFocus={(e) => setInsertIndex(e.currentTarget.selectionStart ?? 0)}
          placeholder="Enter regex pattern..."
          className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm font-mono text-teal-300 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
        <textarea
          value={testString}
          onChange={(e) => setTestString(e.target.value)}
          placeholder="Test string..."
          rows={3}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
        {matchError && <p className="text-xs text-red-400">{matchError}</p>}
        {regexInput && !matchError && testString && (
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm font-mono break-all">
            {matchResult.map((part, i) => (
              <span key={i} className={part.matched ? 'bg-teal-400/30 text-teal-300 rounded px-0.5' : 'text-gray-300'}>
                {part.text}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search patterns..."
          className="flex-1 min-w-40 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['All', ...CATEGORIES].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-teal-400 text-gray-950'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Pattern Grid */}
      <div className="space-y-4">
        {CATEGORIES.filter(cat => selectedCategory === 'All' || cat === selectedCategory).map(cat => {
          const patterns = filtered.filter(p => p.category === cat)
          if (patterns.length === 0) return null
          return (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-teal-400 mb-2">{cat}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {patterns.map((p, i) => (
                  <button
                    key={`${cat}-${i}`}
                    onClick={() => insertPattern(p.pattern)}
                    className="flex items-center gap-2 rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 text-left hover:border-teal-400/30 transition-colors"
                  >
                    <code className="text-sm text-teal-300 font-mono shrink-0">{p.pattern}</code>
                    <span className="text-xs text-gray-500 truncate">{p.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
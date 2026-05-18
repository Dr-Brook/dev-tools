import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import Toggle from '../shared/Toggle'

export default function RegexTester() {
  const [pattern, setPattern] = useState('')
  const [testStr, setTestStr] = useState('')
  const [flagG, setFlagG] = useState(true)
  const [flagI, setFlagI] = useState(false)
  const [flagM, setFlagM] = useState(false)
  const [flagS, setFlagS] = useState(false)
  const [flagU, setFlagU] = useState(false)

  const flags = `${flagG ? 'g' : ''}${flagI ? 'i' : ''}${flagM ? 'm' : ''}${flagS ? 's' : ''}${flagU ? 'u' : ''}`

  const result = useMemo(() => {
    if (!pattern) return { matches: [], groups: [], error: '', highlighted: testStr }
    try {
      const regex = new RegExp(pattern, flags)
      const matches: { full: string; index: number; groups: Record<string, string> | null }[] = []
      let match: RegExpExecArray | null

      if (flagG) {
        while ((match = regex.exec(testStr)) !== null) {
          matches.push({ full: match[0], index: match.index, groups: match.groups ?? null })
          if (match[0].length === 0) regex.lastIndex++
        }
      } else {
        match = regex.exec(testStr)
        if (match) {
          matches.push({ full: match[0], index: match.index, groups: match.groups ?? null })
        }
      }

      // Build highlighted string
      const parts: { text: string; isMatch: boolean }[] = []
      let lastIdx = 0
      for (const m of matches) {
        if (m.index > lastIdx) {
          parts.push({ text: testStr.slice(lastIdx, m.index), isMatch: false })
        }
        parts.push({ text: m.full, isMatch: true })
        lastIdx = m.index + m.full.length
      }
      if (lastIdx < testStr.length) {
        parts.push({ text: testStr.slice(lastIdx), isMatch: false })
      }

      const highlighted = parts
        .map((p) => (p.isMatch ? `<mark>${escapeHtml(p.text)}</mark>` : escapeHtml(p.text)))
        .join('')

      return { matches, groups: matches.flatMap((m) => m.groups ? Object.entries(m.groups) : []), error: '', highlighted }
    } catch (e) {
      return { matches: [], groups: [], error: (e as Error).message, highlighted: testStr }
    }
  }, [pattern, testStr, flags, flagG])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-300">Regex Pattern</label>
        <div className="flex items-center gap-2">
          <span className="text-lg text-gray-500">/</span>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="Enter regex pattern..."
            className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
          <span className="text-lg text-gray-500">/</span>
          <span className="text-sm text-teal-400">{flags}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Toggle label="Global (g)" checked={flagG} onChange={setFlagG} />
        <Toggle label="Case insensitive (i)" checked={flagI} onChange={setFlagI} />
        <Toggle label="Multiline (m)" checked={flagM} onChange={setFlagM} />
        <Toggle label="Dotall (s)" checked={flagS} onChange={setFlagS} />
        <Toggle label="Unicode (u)" checked={flagU} onChange={setFlagU} />
      </div>

      <InputPanel
        label="Test String"
        value={testStr}
        onChange={setTestStr}
        placeholder="Enter text to test against..."
        rows={6}
      />

      {result.error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {result.error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">Matches</label>
          <span className="text-xs text-gray-500">{result.matches.length} match{result.matches.length !== 1 ? 'es' : ''}</span>
        </div>
        <div
          className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: result.highlighted || escapeHtml(testStr) }}
        />
      </div>

      {result.groups.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-300">Capture Groups</label>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
            {result.groups.map(([name, value], i) => (
              <div key={i} className="flex gap-2 text-sm">
                <span className="text-teal-400">${name || i + 1}</span>
                <span className="text-gray-400">=</span>
                <span className="text-gray-200">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
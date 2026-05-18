import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

function textToUnicode(text: string): string {
  return Array.from(text).map((c) => {
    const code = c.codePointAt(0)!
    return `U+${code.toString(16).toUpperCase().padStart(4, '0')}`
  }).join(' ')
}

function unicodeToText(unicode: string): string {
  const points = unicode.trim().split(/\s+/)
  return points.map((p) => {
    const cleaned = p.replace(/^U\+/i, '').replace(/^\\u/i, '')
    const code = parseInt(cleaned, 16)
    return isNaN(code) ? '?' : String.fromCodePoint(code)
  }).join('')
}

export default function TextUnicode() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'text-to-unicode' | 'unicode-to-text'>('text-to-unicode')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      return tab === 'text-to-unicode' ? textToUnicode(input) : unicodeToText(input)
    } catch {
      return 'Invalid input'
    }
  }, [input, tab])

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'text-to-unicode', label: 'Text → Unicode' },
          { id: 'unicode-to-text', label: 'Unicode → Text' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'text-to-unicode' | 'unicode-to-text')}
      />

      <InputPanel
        label={tab === 'text-to-unicode' ? 'Plain Text' : 'Unicode Code Points'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'text-to-unicode' ? 'Enter text...' : 'Enter code points (e.g. U+0041 U+0042 or just 0041 0042)...'}
        rows={6}
      />

      <OutputPanel
        label={tab === 'text-to-unicode' ? 'Unicode Code Points' : 'Decoded Text'}
        value={output}
        rows={6}
      />

      {tab === 'text-to-unicode' && input && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
          <div className="text-xs text-gray-500 mb-2">Character Details</div>
          <div className="flex flex-col gap-1">
            {Array.from(input).map((char, i) => {
              const code = char.codePointAt(0)!
              return (
                <div key={i} className="flex items-center gap-3 text-xs font-mono">
                  <span className="w-8 text-center text-lg text-teal-400">{char}</span>
                  <span className="text-gray-400">U+{code.toString(16).toUpperCase().padStart(4, '0')}</span>
                  <span className="text-gray-500">dec: {code}</span>
                  <span className="text-gray-500">hex: 0x{code.toString(16).toUpperCase()}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

function formatXML(xml: string, indent: number = 2): string {
  let formatted = ''
  let depth = 0
  const tab = ' '.repeat(indent)

  // Remove existing whitespace between tags
  const stripped = xml.replace(/>\s+</g, '><').trim()

  const tokens = stripped.match(/(<[^>]+>)|([^<]+)/g) || []

  for (const token of tokens) {
    if (token.startsWith('</')) {
      depth--
      formatted += tab.repeat(Math.max(0, depth)) + token + '\n'
    } else if (token.startsWith('<') && !token.startsWith('<?') && !token.endsWith('/>') && !token.includes('</')) {
      formatted += tab.repeat(depth) + token + '\n'
      depth++
    } else if (token.startsWith('<?') || token.endsWith('/>')) {
      formatted += tab.repeat(depth) + token + '\n'
    } else if (token.startsWith('<') && token.includes('</')) {
      formatted += tab.repeat(depth) + token + '\n'
    } else {
      // Text content — keep inline
      const trimmed = token.trim()
      if (trimmed) {
        formatted = formatted.trimEnd() + trimmed + '\n'
      }
    }
  }

  return formatted.trimEnd()
}

function minifyXML(xml: string): string {
  return xml.replace(/>\s+</g, '><').replace(/\n/g, '').replace(/\s{2,}/g, ' ').trim()
}

export default function XmlFormatter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'format' | 'minify'>('format')
  const [indent, setIndent] = useState(2)

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'format') {
        return formatXML(input, indent)
      } else {
        return minifyXML(input)
      }
    } catch (e) {
      return `Error: ${(e as Error).message}`
    }
  }, [input, tab, indent])

  const isError = output.startsWith('Error:')
  const originalSize = input ? new Blob([input]).size : 0
  const outputSize = output ? new Blob([output]).size : 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <TabSwitcher
          tabs={[
            { id: 'format', label: 'Format' },
            { id: 'minify', label: 'Minify' },
          ]}
          activeTab={tab}
          onTabChange={(id) => setTab(id as 'format' | 'minify')}
        />
        {tab === 'format' && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Indent:</span>
            <select
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
        )}
      </div>

      <InputPanel
        label="XML Input"
        value={input}
        onChange={setInput}
        placeholder="Paste XML here..."
        rows={10}
        fileUpload
        onFileLoad={(content) => setInput(content)}
      />

      <OutputPanel label={tab === 'format' ? 'Formatted XML' : 'Minified XML'} value={output} rows={10} />

      {!isError && input && output && (
        <div className="flex gap-4 text-xs text-gray-500">
          <span>Input: {originalSize} B</span>
          <span>Output: {outputSize} B</span>
          {tab === 'minify' && (
            <span>Reduction: {Math.round(((originalSize - outputSize) / originalSize) * 100)}%</span>
          )}
        </div>
      )}
    </div>
  )
}
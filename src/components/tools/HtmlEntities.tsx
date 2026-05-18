import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

const encodeMap: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const decodeMap: Record<string, string> = Object.fromEntries(
  Object.entries(encodeMap).map(([k, v]) => [v, k])
)

function encodeHTML(str: string): string {
  return str.replace(/[&<>"']/g, (c) => encodeMap[c] || c)
}

function decodeHTML(str: string): string {
  return str.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, (entity) => decodeMap[entity] || entity)
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
}

export default function HtmlEntities() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'encode' | 'decode'>('encode')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      return tab === 'encode' ? encodeHTML(input) : decodeHTML(input)
    } catch (e) {
      return `Error: ${(e as Error).message}`
    }
  }, [input, tab])

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'encode', label: 'Encode' },
          { id: 'decode', label: 'Decode' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'encode' | 'decode')}
      />

      <InputPanel
        label={tab === 'encode' ? 'Plain Text' : 'HTML Entities'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'encode' ? 'Enter text with <, >, &, " characters...' : 'Enter HTML entities like &lt; &gt; &amp;'}
        rows={6}
      />

      <OutputPanel
        label={tab === 'encode' ? 'Encoded' : 'Decoded'}
        value={output}
        rows={6}
      />

      <div className="text-xs text-gray-500">
        Encodes: &amp; → &amp;amp; &lt; → &amp;lt; &gt; → &amp;gt; &quot; → &amp;quot; ' → &amp;#39;
      </div>
    </div>
  )
}
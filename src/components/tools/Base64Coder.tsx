import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

export default function Base64Coder() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState('encode')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'encode') {
        return btoa(unescape(encodeURIComponent(input)))
      } else {
        return decodeURIComponent(escape(atob(input)))
      }
    } catch {
      if (tab === 'decode') {
        try {
          return atob(input)
        } catch {
          return 'Invalid Base64 string'
        }
      }
      return 'Encoding error'
    }
  }, [input, tab])

  const looksLikeBase64 = useMemo(() => {
    return /^[A-Za-z0-9+/]+=*$/.test(input) && input.length > 20
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'encode', label: 'Encode' },
          { id: 'decode', label: 'Decode' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      {tab === 'decode' && looksLikeBase64 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-400">
          Input looks like Base64 — did you mean to decode?
        </div>
      )}

      <InputPanel
        label={tab === 'encode' ? 'Plain Text' : 'Base64 String'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'}
        rows={6}
      />

      <OutputPanel label={tab === 'encode' ? 'Base64 Encoded' : 'Decoded Text'} value={output} rows={6} />

      {tab === 'encode' && (
        <div className="text-xs text-gray-500">
          💡 Tip: You can also drag & drop a file on the input area to encode it.
        </div>
      )}
    </div>
  )
}
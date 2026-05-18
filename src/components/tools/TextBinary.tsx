import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

function textToBinary(text: string): string {
  return Array.from(text).map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')
}

function textToHex(text: string): string {
  return Array.from(text).map((c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(' ')
}

function binaryToText(binary: string): string {
  const bytes = binary.trim().split(/\s+/)
  return bytes.map((b) => {
    const code = parseInt(b, 2)
    return isNaN(code) ? '?' : String.fromCharCode(code)
  }).join('')
}

export default function TextBinary() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'text-to-binary' | 'binary-to-text'>('text-to-binary')

  const result = useMemo(() => {
    if (!input) return { binary: '', hex: '', text: '' }
    if (tab === 'text-to-binary') {
      return {
        binary: textToBinary(input),
        hex: textToHex(input),
        text: '',
      }
    } else {
      const text = binaryToText(input)
      return {
        binary: '',
        hex: textToHex(text),
        text,
      }
    }
  }, [input, tab])

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'text-to-binary', label: 'Text → Binary' },
          { id: 'binary-to-text', label: 'Binary → Text' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'text-to-binary' | 'binary-to-text')}
      />

      <InputPanel
        label={tab === 'text-to-binary' ? 'Plain Text' : 'Binary'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'text-to-binary' ? 'Enter text...' : 'Enter binary (space-separated bytes)...'}
        rows={4}
      />

      {tab === 'text-to-binary' && (
        <>
          <OutputPanel label="Binary" value={result.binary} rows={4} />
          <OutputPanel label="Hex" value={result.hex} rows={2} />
        </>
      )}

      {tab === 'binary-to-text' && (
        <>
          <OutputPanel label="Decoded Text" value={result.text} rows={4} />
          <OutputPanel label="Hex" value={result.hex} rows={2} />
        </>
      )}
    </div>
  )
}
import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import Toggle from '../shared/Toggle'

export default function UrlCoder() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState('encode')
  const [componentMode, setComponentMode] = useState(true)

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'encode') {
        return componentMode ? encodeURIComponent(input) : encodeURI(input)
      } else {
        return componentMode ? decodeURIComponent(input) : decodeURI(input)
      }
    } catch {
      return 'Invalid input'
    }
  }, [input, tab, componentMode])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <TabSwitcher
          tabs={[
            { id: 'encode', label: 'Encode' },
            { id: 'decode', label: 'Decode' },
          ]}
          activeTab={tab}
          onTabChange={setTab}
        />
        <Toggle
          label="Component encoding (encodeURIComponent)"
          checked={componentMode}
          onChange={setComponentMode}
        />
      </div>

      <InputPanel
        label={tab === 'encode' ? 'Text to encode' : 'URL-encoded string'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'encode' ? 'Enter text or URL...' : 'Enter encoded URL...'}
        rows={6}
      />

      <OutputPanel label={tab === 'encode' ? 'Encoded' : 'Decoded'} value={output} rows={6} />

      <div className="text-xs text-gray-500">
        {componentMode
          ? 'encodeURIComponent encodes all special characters including /, ?, &, ='
          : 'encodeURI preserves URL structure characters like /, ?, &, ='}
      </div>
    </div>
  )
}
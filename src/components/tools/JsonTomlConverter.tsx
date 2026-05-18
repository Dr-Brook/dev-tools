import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import TOML from 'smol-toml'

export default function JsonTomlConverter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'json-to-toml' | 'toml-to-json'>('json-to-toml')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'json-to-toml') {
        const parsed = JSON.parse(input)
        return TOML.stringify(parsed)
      } else {
        const parsed = TOML.parse(input) as Record<string, unknown>
        return JSON.stringify(parsed, null, 2)
      }
    } catch (e) {
      return `Error: ${(e as Error).message}`
    }
  }, [input, tab])

  const isError = output.startsWith('Error:')

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'json-to-toml', label: 'JSON → TOML' },
          { id: 'toml-to-json', label: 'TOML → JSON' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'json-to-toml' | 'toml-to-json')}
      />

      <InputPanel
        label={tab === 'json-to-toml' ? 'JSON Input' : 'TOML Input'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'json-to-toml' ? 'Paste JSON here...' : 'Paste TOML here...'}
        rows={10}
      />

      <OutputPanel
        label={tab === 'json-to-toml' ? 'TOML Output' : 'JSON Output'}
        value={output}
        rows={10}
      />

      {isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {output}
        </div>
      )}
    </div>
  )
}
import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import yaml from 'js-yaml'

export default function YamlJsonConverter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'yaml-to-json') {
        const parsed = yaml.load(input)
        return JSON.stringify(parsed, null, 2)
      } else {
        const parsed = JSON.parse(input)
        return yaml.dump(parsed, { indent: 2, lineWidth: 120, noRefs: true })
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
          { id: 'yaml-to-json', label: 'YAML → JSON' },
          { id: 'json-to-yaml', label: 'JSON → YAML' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'yaml-to-json' | 'json-to-yaml')}
      />

      <InputPanel
        label={tab === 'yaml-to-json' ? 'YAML Input' : 'JSON Input'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'yaml-to-json' ? 'Paste YAML here...' : 'Paste JSON here...'}
        rows={10}
      />

      <OutputPanel
        label={tab === 'yaml-to-json' ? 'JSON Output' : 'YAML Output'}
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
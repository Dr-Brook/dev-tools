import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import TOML from 'smol-toml'
import yaml from 'js-yaml'

export default function YamlTomlConverter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'yaml-to-toml' | 'toml-to-yaml'>('yaml-to-toml')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'yaml-to-toml') {
        const parsed = yaml.load(input) as Record<string, unknown>
        return TOML.stringify(parsed)
      } else {
        const parsed = TOML.parse(input) as Record<string, unknown>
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
          { id: 'yaml-to-toml', label: 'YAML → TOML' },
          { id: 'toml-to-yaml', label: 'TOML → YAML' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'yaml-to-toml' | 'toml-to-yaml')}
      />

      <InputPanel
        label={tab === 'yaml-to-toml' ? 'YAML Input' : 'TOML Input'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'yaml-to-toml' ? 'Paste YAML here...' : 'Paste TOML here...'}
        rows={10}
      />

      <OutputPanel
        label={tab === 'yaml-to-toml' ? 'TOML Output' : 'YAML Output'}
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
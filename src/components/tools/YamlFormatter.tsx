import { useState } from 'react'
import yaml from 'js-yaml'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import TabSwitcher from '../shared/TabSwitcher'

const TABS = [
  { id: 'format', label: 'Format' },
  { id: 'minify', label: 'Minify' },
]

export default function YamlFormatter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState('format')
  const [error, setError] = useState('')

  const output = (() => {
    if (!input.trim()) return ''
    setError('')
    try {
      const parsed = yaml.load(input)

      if (tab === 'format') {
        return yaml.dump(parsed, {
          indent: 2,
          lineWidth: 120,
          noRefs: true,
          sortKeys: false,
          quotingType: "'",
          forceQuotes: false,
        })
      } else {
        return yaml.dump(parsed, {
          indent: 2,
          lineWidth: -1,
          noRefs: true,
          sortKeys: false,
        })
      }
    } catch (e) {
      setError((e as Error).message)
      return ''
    }
  })()

  const stats = input.trim() ? (() => {
    try {
      yaml.load(input)
      return { valid: true }
    } catch {
      return { valid: false }
    }
  })() : null

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">YAML Formatter</h2>
        <p className="text-sm text-gray-400">Format and minify YAML with consistent indentation</p>
      </div>

      <div className="flex items-center gap-3">
        <TabSwitcher tabs={TABS} activeTab={tab} onTabChange={setTab} />
        {stats && (
          <span className={`text-xs ${stats.valid ? 'text-green-400' : 'text-red-400'}`}>
            {stats.valid ? '✓ Valid YAML' : '✗ Invalid YAML'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <InputPanel
          label="Input YAML"
          value={input}
          onChange={setInput}
          placeholder="Paste YAML here..."
          rows={14}
        />

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Output</label>
            {output && <CopyButton text={output} />}
          </div>
          <textarea
            value={output}
            readOnly
            rows={14}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-800 bg-red-900/20 p-3">
          <p className="text-sm text-red-400 font-mono">{error}</p>
        </div>
      )}

      {input.trim() && !error && (
        <div className="flex gap-3 text-xs text-gray-400">
          <span>Input: {input.length} chars</span>
          {output && <span>Output: {output.length} chars</span>}
          {output && input.length > 0 && (
            <span>Ratio: {(output.length / input.length * 100).toFixed(1)}%</span>
          )}
        </div>
      )}
    </div>
  )
}
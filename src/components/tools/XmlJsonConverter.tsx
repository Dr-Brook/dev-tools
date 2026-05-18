import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import { XMLParser, XMLBuilder } from 'fast-xml-parser'

export default function XmlJsonConverter() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'xml-to-json' | 'json-to-xml'>('xml-to-json')

  const output = useMemo(() => {
    if (!input) return ''
    try {
      if (tab === 'xml-to-json') {
        const parser = new XMLParser({
          ignoreAttributes: false,
          attributeNamePrefix: '@_',
        })
        const parsed = parser.parse(input)
        return JSON.stringify(parsed, null, 2)
      } else {
        const parsed = JSON.parse(input)
        const builder = new XMLBuilder({
          ignoreAttributes: false,
          attributeNamePrefix: '@_',
          format: true,
          indentBy: '  ',
          suppressBooleanAttributes: false,
        })
        let xml = builder.build(parsed)
        if (!xml.startsWith('<?xml')) {
          xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml
        }
        return xml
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
          { id: 'xml-to-json', label: 'XML → JSON' },
          { id: 'json-to-xml', label: 'JSON → XML' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'xml-to-json' | 'json-to-xml')}
      />

      <InputPanel
        label={tab === 'xml-to-json' ? 'XML Input' : 'JSON Input'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'xml-to-json' ? 'Paste XML here...' : 'Paste JSON here...'}
        rows={10}
      />

      <OutputPanel
        label={tab === 'xml-to-json' ? 'JSON Output' : 'XML Output'}
        value={output}
        rows={10}
      />

      {isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {output}
        </div>
      )}

      <div className="text-xs text-gray-500">
        Attributes use @_ prefix. Array elements are preserved.
      </div>
    </div>
  )
}
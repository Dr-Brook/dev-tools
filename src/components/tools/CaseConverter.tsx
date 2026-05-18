import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

function toCamelCase(str: string): string {
  return str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
    .replace(/^[A-Z]/, (c) => c.toLowerCase())
}

function toSnakeCase(str: string): string {
  return str.replace(/([A-Z])/g, '_$1').replace(/[-\s]+/g, '_').replace(/^_/, '').toLowerCase()
}

function toKebabCase(str: string): string {
  return str.replace(/([A-Z])/g, '-$1').replace(/[_\s]+/g, '-').replace(/^-/, '').toLowerCase()
}

function toPascalCase(str: string): string {
  return str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
    .replace(/^[a-z]/, (c) => c.toUpperCase())
}

function toUpperCase(str: string): string {
  return str.replace(/([A-Z])/g, '_$1').replace(/[-\s]+/g, '_').replace(/^_/, '').toUpperCase()
}

function toTitleCase(str: string): string {
  return str.replace(/[-_\s]+(.)/g, (_, c) => ' ' + c.toUpperCase())
    .replace(/^[a-z]/, (c) => c.toUpperCase())
}

function toSentenceCase(str: string): string {
  const result = str.replace(/[-_\s]+/g, ' ').toLowerCase()
  return result.charAt(0).toUpperCase() + result.slice(1)
}

const conversions = [
  { label: 'camelCase', fn: toCamelCase },
  { label: 'snake_case', fn: toSnakeCase },
  { label: 'kebab-case', fn: toKebabCase },
  { label: 'PascalCase', fn: toPascalCase },
  { label: 'UPPER_CASE', fn: toUpperCase },
  { label: 'Title Case', fn: toTitleCase },
  { label: 'Sentence case', fn: toSentenceCase },
]

export default function CaseConverter() {
  const [input, setInput] = useState('')

  const results = useMemo(() => {
    if (!input) return conversions.map((c) => ({ ...c, value: '' }))
    return conversions.map((c) => ({ ...c, value: c.fn(input) }))
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Enter text to convert (e.g. myVariableName, some-text, some_text)..."
        rows={3}
      />

      <div className="flex flex-col gap-2">
        {results.map((c) => (
          <div key={c.label} className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-900 p-3">
            <span className="w-28 shrink-0 text-xs font-medium text-gray-500">{c.label}</span>
            <code className="flex-1 truncate font-mono text-sm text-gray-200">
              {c.value || '-'}
            </code>
            {c.value && <CopyButton text={c.value} />}
          </div>
        ))}
      </div>
    </div>
  )
}
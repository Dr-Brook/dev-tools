import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'

export default function Slugify() {
  const [input, setInput] = useState('')
  const [separator, setSeparator] = useState('-')
  const [lowercase, setLowercase] = useState(true)
  const [strict, setStrict] = useState(true)

  const output = useMemo(() => {
    if (!input) return ''
    let result = input.trim()

    // Remove accents
    result = result.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

    if (lowercase) result = result.toLowerCase()

    if (strict) {
      result = result.replace(/[^a-zA-Z0-9\s-]/g, '')
    }

    // Replace spaces and underscores with separator
    result = result.replace(/[\s_]+/g, separator)

    // Remove duplicate separators
    const sepRegex = new RegExp(`\\${separator === '-' ? '-' : separator}{2,}`, 'g')
    result = result.replace(sepRegex, separator)

    // Remove leading/trailing separators
    result = result.replace(new RegExp(`^\\${separator}|\\${separator}$`, 'g'), '')

    return result
  }, [input, separator, lowercase, strict])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Enter text to slugify..."
        rows={3}
      />

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Separator:</span>
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-200"
          >
            <option value="-">- (hyphen)</option>
            <option value="_">_ (underscore)</option>
            <option value=".">. (dot)</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={lowercase}
            onChange={(e) => setLowercase(e.target.checked)}
            className="rounded border-gray-700"
          />
          <span className="text-sm text-gray-300">Lowercase</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={strict}
            onChange={(e) => setStrict(e.target.checked)}
            className="rounded border-gray-700"
          />
          <span className="text-sm text-gray-300">Strict (remove special chars)</span>
        </label>
      </div>

      <OutputPanel label="Slug" value={output} rows={2} />

      <div className="text-xs text-gray-500">
        Removes accents, replaces spaces/underscores with the chosen separator, and optionally strips special characters.
      </div>
    </div>
  )
}
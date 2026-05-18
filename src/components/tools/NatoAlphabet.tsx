import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

const natoAlphabet: Record<string, string> = {
  a: 'Alpha', b: 'Bravo', c: 'Charlie', d: 'Delta', e: 'Echo',
  f: 'Foxtrot', g: 'Golf', h: 'Hotel', i: 'India', j: 'Juliet',
  k: 'Kilo', l: 'Lima', m: 'Mike', n: 'November', o: 'Oscar',
  p: 'Papa', q: 'Quebec', r: 'Romeo', s: 'Sierra', t: 'Tango',
  u: 'Uniform', v: 'Victor', w: 'Whiskey', x: 'X-ray', y: 'Yankee',
  z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four',
  '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner',
}

export default function NatoAlphabetTool() {
  const [input, setInput] = useState('')

  const result = useMemo(() => {
    if (!input) return { lines: [], formatted: '' }
    const lines = Array.from(input.toLowerCase()).map((char) => {
      if (char === ' ') return { char: ' ', nato: '(space)' }
      if (natoAlphabet[char]) return { char, nato: natoAlphabet[char] }
      return { char, nato: `(${char})` }
    })
    const formatted = lines
      .filter((l) => l.char !== ' ')
      .map((l) => l.nato)
      .join(' ')
    return { lines, formatted }
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Enter text to convert to NATO alphabet..."
        rows={3}
      />

      {result.formatted && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">NATO Phonetic</label>
            <CopyButton text={result.formatted} />
          </div>
          <textarea
            value={result.formatted}
            readOnly
            rows={3}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100"
          />
        </div>
      )}

      {result.lines.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
          <div className="text-xs text-gray-500 mb-2">Letter by Letter</div>
          <div className="flex flex-wrap gap-2">
            {result.lines.map((l, i) => (
              <div key={i} className="flex flex-col items-center rounded-lg border border-gray-700 px-3 py-2">
                <span className="text-lg font-bold text-teal-400">{l.char === ' ' ? '⎵' : l.char.toUpperCase()}</span>
                <span className="text-xs text-gray-400">{l.nato}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
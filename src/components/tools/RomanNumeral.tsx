import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

const romanNumerals: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
  [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
  [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]

function toRoman(num: number): string {
  if (num <= 0 || num > 3999 || !Number.isInteger(num)) return 'Invalid (1-3999)'
  let result = ''
  for (const [value, symbol] of romanNumerals) {
    while (num >= value) {
      result += symbol
      num -= value
    }
  }
  return result
}

function fromRoman(roman: string): number | null {
  const values: Record<string, number> = {
    I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
  }
  const s = roman.toUpperCase().trim()
  if (!s) return null

  for (const ch of s) {
    if (!(ch in values)) return null
  }

  let result = 0
  for (let i = 0; i < s.length; i++) {
    const current = values[s[i]]
    const next = values[s[i + 1]]
    if (next && current < next) {
      result += next - current
      i++
    } else {
      result += current
    }
  }

  // Validate round-trip
  if (toRoman(result) !== s) return null
  return result
}

export default function RomanNumeral() {
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<'decimal-to-roman' | 'roman-to-decimal'>('decimal-to-roman')

  const output = useMemo(() => {
    if (!input.trim()) return ''
    if (tab === 'decimal-to-roman') {
      const num = parseInt(input, 10)
      if (isNaN(num)) return 'Invalid: enter a whole number'
      return toRoman(num)
    } else {
      const result = fromRoman(input)
      if (result === null) return 'Invalid Roman numeral'
      return String(result)
    }
  }, [input, tab])

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'decimal-to-roman', label: 'Decimal → Roman' },
          { id: 'roman-to-decimal', label: 'Roman → Decimal' },
        ]}
        activeTab={tab}
        onTabChange={(id) => setTab(id as 'decimal-to-roman' | 'roman-to-decimal')}
      />

      <InputPanel
        label={tab === 'decimal-to-roman' ? 'Decimal Number' : 'Roman Numeral'}
        value={input}
        onChange={setInput}
        placeholder={tab === 'decimal-to-roman' ? 'Enter a number (1-3999)...' : 'Enter Roman numeral (e.g. XLII)...'}
        rows={3}
      />

      <OutputPanel
        label={tab === 'decimal-to-roman' ? 'Roman Numeral' : 'Decimal Number'}
        value={output}
        rows={3}
      />

      {tab === 'decimal-to-roman' && (
        <div className="text-xs text-gray-500">
          Converts integers from 1 to 3999. Standard Roman numeral rules apply.
        </div>
      )}
    </div>
  )
}
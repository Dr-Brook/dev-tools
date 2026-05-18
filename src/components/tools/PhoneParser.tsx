import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import { parsePhoneNumberFromString } from 'libphonenumber-js'

interface ParsedPhone {
  valid: boolean
  country?: string
  countryCode?: string
  national?: string
  international?: string
  e164?: string
  type?: string
  rawInput: string
}

function parsePhone(input: string): ParsedPhone {
  if (!input.trim()) return { valid: false, rawInput: input }

  try {
    const parsed = parsePhoneNumberFromString(input)
    if (!parsed) return { valid: false, rawInput: input }

    return {
      valid: parsed.isValid(),
      country: parsed.country,
      countryCode: parsed.countryCallingCode,
      national: parsed.formatNational(),
      international: parsed.formatInternational(),
      e164: parsed.format('E.164'),
      type: parsed.getType?.() || 'unknown',
      rawInput: input,
    }
  } catch {
    return { valid: false, rawInput: input }
  }
}

export default function PhoneParser() {
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ParsedPhone | null>(null)

  const parse = () => {
    setParsed(parsePhone(input))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Phone Parser/Formatter</h2>
        <p className="text-sm text-gray-400">Parse and format phone numbers in any format</p>
      </div>

      <div className="flex gap-2">
        <InputPanel
          label="Phone Number"
          value={input}
          onChange={setInput}
          placeholder="e.g. +1 (555) 123-4567, +44 20 7946 0958"
          rows={2}
          className="flex-1"
        />
        <button
          onClick={parse}
          className="shrink-0 self-end rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Parse
        </button>
      </div>

      {parsed && (
        <div className="space-y-2">
          <div className={`rounded-lg border p-3 ${parsed.valid ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
            <span className={`text-sm font-medium ${parsed.valid ? 'text-green-400' : 'text-red-400'}`}>
              {parsed.valid ? '✓ Valid phone number' : '✗ Invalid phone number'}
            </span>
          </div>

          {parsed.valid && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: 'E.164', value: parsed.e164 },
                { label: 'International', value: parsed.international },
                { label: 'National', value: parsed.national },
                { label: 'Country', value: parsed.country },
                { label: 'Country Code', value: parsed.countryCode ? `+${parsed.countryCode}` : '' },
                { label: 'Type', value: parsed.type },
              ].filter(item => item.value).map(item => (
                <div key={item.label} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-400">{item.label}</span>
                    <CopyButton text={item.value!} />
                  </div>
                  <code className="text-sm font-mono text-teal-300 block mt-1">{item.value}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

function validateIBAN(iban: string): { valid: boolean; countryCode: string; checkDigits: string; bban: string; formatted: string; error?: string } {
  const cleaned = iban.replace(/\s/g, '').toUpperCase()
  if (cleaned.length < 4) return { valid: false, countryCode: '', checkDigits: '', bban: '', formatted: '', error: 'Too short' }

  const countryCode = cleaned.slice(0, 2)
  const checkDigits = cleaned.slice(2, 4)
  const bban = cleaned.slice(4)

  // Move first 4 chars to end
  const rearranged = bban + countryCode + checkDigits

  // Convert letters to numbers (A=10, B=11, ...)
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55))

  // Check mod 97
  let remainder = ''
  for (const digit of numeric) {
    remainder = remainder + digit
    const num = parseInt(remainder)
    if (!isNaN(num) && num > 0) {
      remainder = String(num % 97)
    }
  }

  const valid = remainder === '1'

  // Format with spaces every 4 chars
  const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim()

  return { valid, countryCode, checkDigits, bban, formatted }
}

const COUNTRY_LENGTHS: Record<string, number> = {
  AL: 28, AD: 24, AT: 20, AZ: 28, BH: 22, BE: 16, BA: 20, BR: 29, BG: 22, HR: 21,
  CY: 28, CZ: 24, DK: 18, EE: 20, FO: 18, FI: 18, FR: 27, GE: 22, DE: 22, GI: 23,
  GR: 27, GL: 18, HU: 28, IS: 26, IE: 22, IL: 23, IT: 27, JO: 30, KW: 30, LV: 21,
  LB: 28, LI: 21, LT: 20, LU: 20, MK: 19, MT: 31, MR: 27, MU: 30, MC: 27, MD: 24,
  ME: 22, NL: 18, NO: 15, PK: 24, PS: 29, PL: 28, PT: 25, QA: 29, RO: 24, SM: 27,
  SA: 24, RS: 22, SK: 24, SI: 19, ES: 24, SE: 24, CH: 21, TN: 24, TR: 26, AE: 23,
  GB: 22, VA: 22,
}

export default function IbanValidator() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ReturnType<typeof validateIBAN> | null>(null)

  const validate = () => {
    setResult(validateIBAN(input))
  }

  const expectedLength = result?.countryCode ? COUNTRY_LENGTHS[result.countryCode] : null

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">IBAN Validator</h2>
        <p className="text-sm text-gray-400">Validate and parse International Bank Account Numbers</p>
      </div>

      <div className="flex gap-2">
        <InputPanel
          label="IBAN"
          value={input}
          onChange={setInput}
          placeholder="e.g. GB82 WEST 1234 5698 7654 32"
          rows={2}
          className="flex-1"
        />
        <button
          onClick={validate}
          className="shrink-0 self-end rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Validate
        </button>
      </div>

      {result && (
        <div className="space-y-3">
          <div className={`rounded-lg border p-4 ${result.valid ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
            <span className={`text-sm font-medium ${result.valid ? 'text-green-400' : 'text-red-400'}`}>
              {result.valid ? '✓ Valid IBAN' : `✗ Invalid IBAN${result.error ? ': ' + result.error : ''}`}
            </span>
          </div>

          {result.valid && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: 'Country Code', value: result.countryCode },
                { label: 'Check Digits', value: result.checkDigits },
                { label: 'BBAN', value: result.bban },
                { label: 'Formatted', value: result.formatted },
                ...(expectedLength ? [{ label: 'Expected Length', value: String(expectedLength) }] : []),
                { label: 'Actual Length', value: String(input.replace(/\s/g, '').length) },
              ].map(item => (
                <div key={item.label} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-400">{item.label}</span>
                    <CopyButton text={item.value} />
                  </div>
                  <code className="text-sm font-mono text-teal-300 block mt-1 break-all">{item.value}</code>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import CopyButton from '../shared/CopyButton'
import { lookupMacVendor, formatMac } from '../../lib/oui'

export default function MacLookup() {
  const [input, setInput] = useState('')
  const [vendor, setVendor] = useState<string | null>(null)

  const lookup = () => {
    const result = lookupMacVendor(input)
    setVendor(result)
  }

  const formats = input ? (() => {
    const normalized = input.replace(/[:\-.]/g, '').toLowerCase()
    if (normalized.length !== 12) return null
    return {
      'Colon': formatMac(input, ':'),
      'Hyphen': formatMac(input, '-'),
      'Dot': formatMac(input, '.'),
      'No separator': formatMac(input, ''),
    }
  })() : null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">MAC Address</label>
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setVendor(null) }}
          placeholder="e.g. 00:1A:2B:3C:4D:5E"
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <button
        onClick={lookup}
        disabled={!input}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
      >
        Look Up Vendor
      </button>

      {vendor !== null && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-300">Vendor / Manufacturer</span>
            <CopyButton text={vendor} />
          </div>
          <p className="mt-2 text-lg text-teal-400 font-medium">
            {vendor || 'Unknown vendor (not in local database)'}
          </p>
        </div>
      )}

      {formats && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">MAC Format Variations</h3>
          <div className="flex flex-col gap-2">
            {Object.entries(formats).map(([fmt, val]) => (
              <div key={fmt} className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{fmt}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-200 font-mono">{val}</span>
                  <CopyButton text={val} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-500">
        Supports XX:XX:XX:XX:XX:XX, XX-XX-XX-XX-XX-XX, XXXX.XXXX.XXXX formats. Database covers ~200+ common enterprise vendors.
      </div>
    </div>
  )
}
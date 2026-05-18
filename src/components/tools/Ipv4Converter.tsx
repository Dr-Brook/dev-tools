import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

function parseIPv4(ip: string): number | null {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return null
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

export default function Ipv4Converter() {
  const [input, setInput] = useState('192.168.1.1')

  const results = useMemo(() => {
    const num = parseIPv4(input)
    if (num === null) return null

    const binary = [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255,
    ].map(o => o.toString(2).padStart(8, '0')).join('.')

    const hex = [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255,
    ].map(o => o.toString(16).padStart(2, '0')).join(':')

    const decimal = num.toString(10)
    const ipv6 = `::ffff:${input}`
    const octal = [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255,
    ].map(o => '0' + o.toString(8)).join('.')

    return {
      'Decimal': decimal,
      'Binary': binary,
      'Hexadecimal': hex,
      'Octal': octal,
      'IPv6 Mapped': ipv6,
      'Integer': num.toString(),
    }
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">IPv4 Address</label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 192.168.1.1"
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      {results ? (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">Conversions</h3>
          <div className="flex flex-col gap-3">
            {Object.entries(results).map(([format, value]) => (
              <div key={format} className="flex items-start justify-between gap-3">
                <span className="text-sm text-gray-400 min-w-[100px]">{format}</span>
                <div className="flex items-center gap-2 flex-1 justify-end">
                  <span className="text-sm text-gray-200 font-mono break-all text-right">{value}</span>
                  <CopyButton text={value} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : input && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          Invalid IPv4 address
        </div>
      )}
    </div>
  )
}
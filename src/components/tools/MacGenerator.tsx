import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

function generateMac(prefix: string, caseLower: boolean): string {
  const bytes: number[] = []
  if (prefix) {
    const clean = prefix.replace(/[:\-.]/g, '').toLowerCase()
    for (let i = 0; i < clean.length; i += 2) {
      bytes.push(parseInt(clean.substring(i, i + 2), 16))
    }
  }
  // Fill remaining bytes randomly
  while (bytes.length < 6) {
    const arr = new Uint8Array(1)
    crypto.getRandomValues(arr)
    bytes.push(arr[0])
  }
  // Set locally administered bit (bit 1 of first byte) and unicast (bit 0 = 0)
  bytes[0] = (bytes[0] & 0xfc) | 0x02

  const hex = bytes.map(b => b.toString(16).padStart(2, '0'))
  const formatted = caseLower ? hex.map(h => h.toLowerCase()) : hex.map(h => h.toUpperCase())
  return formatted.join(':')
}

export default function MacGenerator() {
  const [count, setCount] = useState(5)
  const [prefix, setPrefix] = useState('')
  const [caseLower, setCaseLower] = useState(false)
  const [macs, setMacs] = useState<string[]>([])

  const generate = () => {
    const result: string[] = []
    for (let i = 0; i < Math.min(count, 1000); i++) {
      result.push(generateMac(prefix, caseLower))
    }
    setMacs(result)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Count (1-1000)</label>
          <input
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(1000, parseInt(e.target.value) || 1)))}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Prefix (optional)</label>
          <input
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="e.g. 00:1A:2B"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Case</label>
          <div className="flex gap-2">
            <button
              onClick={() => setCaseLower(false)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                !caseLower ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              UPPER
            </button>
            <button
              onClick={() => setCaseLower(true)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                caseLower ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              lower
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={generate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
      >
        Generate MAC Addresses
      </button>

      {macs.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-300">{macs.length} MAC Address{macs.length > 1 ? 'es' : ''}</span>
            <CopyButton text={macs.join('\n')} />
          </div>
          <div className="max-h-80 overflow-y-auto">
            {macs.map((mac, i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <span className="text-sm text-gray-200 font-mono">{mac}</span>
                <CopyButton text={mac} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

function ipToInt(ip: string): number | null {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return null
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function intToIp(num: number): string {
  return `${(num >>> 24) & 255}.${(num >>> 16) & 255}.${(num >>> 8) & 255}.${num & 255}`
}

function ipRangeToCidr(start: number, end: number): string[] {
  const cidrs: string[] = []
  let current = start
  while (current <= end) {
    // Find the largest block that starts at current and fits within range
    let maxBits = 32
    // Must be aligned to block size
    for (let bits = 0; bits < 32; bits++) {
      if ((current & ((1 << bits) - 1)) !== 0) {
        maxBits = bits
        break
      }
    }
    // Block must not exceed end
    for (let bits = maxBits; bits >= 0; bits--) {
      const blockSize = bits === 0 ? 1 : (1 << bits)
      if (current + blockSize - 1 <= end) {
        cidrs.push(`${intToIp(current)}/${32 - bits}`)
        current += blockSize
        break
      }
    }
  }
  return cidrs
}

export default function Ipv4Range() {
  const [startIp, setStartIp] = useState('192.168.1.0')
  const [endIp, setEndIp] = useState('192.168.1.255')

  const result = useMemo(() => {
    const start = ipToInt(startIp)
    const end = ipToInt(endIp)
    if (start === null || end === null || start > end) return null

    const totalHosts = end - start + 1
    const cidrs = ipRangeToCidr(start, end)

    // Find the subnet mask from the first CIDR if it's a single block
    let subnetMask = ''
    if (cidrs.length === 1) {
      const cidr = parseInt(cidrs[0].split('/')[1])
      const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0
      subnetMask = intToIp(mask)
    }

    return {
      startIp: intToIp(start),
      endIp: intToIp(end),
      totalHosts: totalHosts.toLocaleString(),
      cidrs: cidrs,
      subnetMask: subnetMask || '(multiple blocks)',
    }
  }, [startIp, endIp])

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Start IP</label>
          <input
            type="text"
            value={startIp}
            onChange={(e) => setStartIp(e.target.value)}
            placeholder="192.168.1.0"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">End IP</label>
          <input
            type="text"
            value={endIp}
            onChange={(e) => setEndIp(e.target.value)}
            placeholder="192.168.1.255"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
      </div>

      {result ? (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">Range Details</h3>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Start IP</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-200 font-mono">{result.startIp}</span>
                <CopyButton text={result.startIp} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">End IP</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-200 font-mono">{result.endIp}</span>
                <CopyButton text={result.endIp} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Total Hosts</span>
              <span className="text-sm text-gray-200 font-mono">{result.totalHosts}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Subnet Mask</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-200 font-mono">{result.subnetMask}</span>
                {result.subnetMask !== '(multiple blocks)' && <CopyButton text={result.subnetMask} />}
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-300">CIDR Notation</span>
              <CopyButton text={result.cidrs.join('\n')} />
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-800 p-3">
              {result.cidrs.map((cidr, i) => (
                <div key={i} className="text-sm text-gray-200 font-mono">{cidr}</div>
              ))}
            </div>
          </div>
        </div>
      ) : (startIp || endIp) ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          Invalid IP range. Ensure start IP is less than or equal to end IP.
        </div>
      ) : null}
    </div>
  )
}
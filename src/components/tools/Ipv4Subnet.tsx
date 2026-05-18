import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

function ipToInt(ip: string): number {
  const parts = ip.split('.').map(Number)
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function intToIp(num: number): string {
  return `${(num >>> 24) & 255}.${(num >>> 16) & 255}.${(num >>> 8) & 255}.${num & 255}`
}

function calcSubnet(input: string): Record<string, string> | null {
  const match = input.match(/^(\d+\.\d+\.\d+\.\d+)\/(\d+)$/)
  if (!match) return null
  const ip = match[1]
  const cidr = parseInt(match[2])
  if (cidr < 0 || cidr > 32) return null

  const ipInt = ipToInt(ip)
  const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0
  const network = (ipInt & mask) >>> 0
  const broadcast = (network | ~mask) >>> 0
  const firstUsable = cidr >= 31 ? network : (network + 1) >>> 0
  const lastUsable = cidr >= 31 ? broadcast : (broadcast - 1) >>> 0
  const totalHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2

  // binary representation
  const binaryIp = ip.split('.').map(o => o.padStart(8, '0')).map(o => parseInt(o).toString(2).padStart(8, '0')).join('.')
  const binaryMask = [24, 16, 8, 0].map(s => ((mask >>> s) & 255).toString(2).padStart(8, '0')).join('.')

  return {
    'Network Address': intToIp(network),
    'Broadcast Address': intToIp(broadcast),
    'First Usable Host': intToIp(firstUsable),
    'Last Usable Host': intToIp(lastUsable),
    'Subnet Mask': intToIp(mask),
    'Wildcard Mask': intToIp(~mask >>> 0),
    'CIDR Notation': `/${cidr}`,
    'Total Usable Hosts': totalHosts.toLocaleString(),
    'IP Class': cidr >= 24 ? (network >>> 24) < 128 ? 'A' : (network >>> 24) < 192 ? 'B' : 'C' : 'N/A',
    'Binary Subnet Mask': binaryMask,
    'Binary IP': binaryIp,
  }
}

export default function Ipv4Subnet() {
  const [input, setInput] = useState('192.168.1.0/24')

  const result = useMemo(() => calcSubnet(input), [input])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">IP Address / CIDR</label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. 192.168.1.0/24"
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      {result ? (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">Subnet Details</h3>
          <div className="flex flex-col gap-2">
            {Object.entries(result).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-sm text-gray-400">{key}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-200 font-mono">{value}</span>
                  <CopyButton text={value} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : input && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          Invalid CIDR notation. Use format: 192.168.1.0/24
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-500">
        Enter an IPv4 address with CIDR prefix (e.g., 10.0.0.0/8, 172.16.0.0/12, 192.168.1.0/24)
      </div>
    </div>
  )
}
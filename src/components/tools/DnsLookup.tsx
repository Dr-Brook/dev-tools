import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

type RecordType = 'A' | 'AAAA' | 'MX' | 'TXT' | 'CNAME' | 'NS' | 'SOA'

interface DnsRecord {
  name: string
  type: number
  ttl: number
  data: string
  priority?: number
}

const DOH_SERVERS = [
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query' },
  { name: 'Google', url: 'https://dns.google/dns-query' },
]

const TYPE_MAP: Record<string, number> = {
  A: 1, AAAA: 28, MX: 15, TXT: 16, CNAME: 5, NS: 2, SOA: 6,
}

export default function DnsLookup() {
  const [domain, setDomain] = useState('')
  const [records, setRecords] = useState<Record<RecordType, DnsRecord[]> | null>(null)
  const [server, setServer] = useState(DOH_SERVERS[0].url)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const lookup = async () => {
    if (!domain.trim()) return
    setLoading(true)
    setError('')
    setRecords(null)

    const results: Record<RecordType, DnsRecord[]> = {
      A: [], AAAA: [], MX: [], TXT: [], CNAME: [], NS: [], SOA: [],
    }

    try {
      for (const type of Object.keys(TYPE_MAP) as RecordType[]) {
        try {
          const response = await fetch(`${server}?name=${encodeURIComponent(domain)}&type=${TYPE_MAP[type]}`, {
            headers: { 'Accept': 'application/dns-json' },
          })
          const data = await response.json()
          if (data.Answer) {
            results[type] = data.Answer.map((a: any) => ({
              name: a.name,
              type: a.type,
              ttl: a.TTL,
              data: a.data,
              priority: a.priority,
            }))
          }
        } catch {
          // Individual record type failures are ok
        }
      }
      setRecords(results)
    } catch (e) {
      setError(`DNS lookup failed: ${(e as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  const hasAnyRecords = records && Object.values(records).some(r => r.length > 0)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">DNS Lookup</h2>
        <p className="text-sm text-gray-400">Query DNS records via DNS-over-HTTPS — no server needed</p>
      </div>

      <div className="flex gap-2">
        <InputPanel
          label="Domain"
          value={domain}
          onChange={setDomain}
          placeholder="e.g. example.com"
          rows={1}
          className="flex-1"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Server</label>
          <select
            value={server}
            onChange={(e) => setServer(e.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          >
            {DOH_SERVERS.map(s => (
              <option key={s.url} value={s.url}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={lookup}
        disabled={loading}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 self-start"
      >
        {loading ? 'Looking up...' : 'Lookup'}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {hasAnyRecords && (
        <div className="space-y-4">
          {(Object.entries(records!) as [RecordType, DnsRecord[]][]).map(([type, recs]) => {
            if (recs.length === 0) return null
            return (
              <div key={type} className="rounded-lg border border-gray-700 bg-gray-900 p-4">
                <h3 className="text-sm font-semibold text-teal-400 mb-2">{type} Records ({recs.length})</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="px-3 py-1.5 text-left text-gray-400">Name</th>
                        <th className="px-3 py-1.5 text-left text-gray-400">TTL</th>
                        <th className="px-3 py-1.5 text-left text-gray-400">Data</th>
                        <th className="px-3 py-1.5 text-right text-gray-400"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {recs.map((rec, i) => (
                        <tr key={i} className="border-b border-gray-800 last:border-0">
                          <td className="px-3 py-1.5 font-mono text-gray-300 text-xs">{rec.name}</td>
                          <td className="px-3 py-1.5 text-gray-400">{rec.ttl}s</td>
                          <td className="px-3 py-1.5 font-mono text-teal-300 text-xs break-all">{rec.data}</td>
                          <td className="px-3 py-1.5 text-right"><CopyButton text={rec.data} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {records && !hasAnyRecords && !loading && (
        <p className="text-sm text-gray-400">No DNS records found for {domain}</p>
      )}
    </div>
  )
}
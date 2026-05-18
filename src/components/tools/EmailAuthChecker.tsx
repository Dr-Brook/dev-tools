import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

interface DnsResult {
  spf: { record: string; parsed: string[] } | null
  dmarc: { record: string; parsed: string[] } | null
  dkim: { selector: string; record: string; parsed: string[] } | null
}

const DOH_SERVERS = [
  { name: 'Cloudflare', url: 'https://cloudflare-dns.com/dns-query' },
  { name: 'Google', url: 'https://dns.google/dns-query' },
]

async function queryTxt(server: string, domain: string): Promise<string[]> {
  const res = await fetch(`${server}?name=${encodeURIComponent(domain)}&type=16`, {
    headers: { Accept: 'application/dns-json' },
  })
  const data = await res.json()
  if (!data.Answer) return []
  return data.Answer.filter((a: any) => a.type === 16).map((a: any) => {
    // Remove quotes from TXT record data
    let txt = a.data as string
    if (txt.startsWith('"') && txt.endsWith('"')) txt = txt.slice(1, -1)
    return txt
  })
}

function parseSpf(record: string): string[] {
  const parts = record.split(' ')
  const parsed: string[] = []
  if (!parts[0].startsWith('v=spf1')) parsed.push('⚠️ Not a valid SPF record (must start with v=spf1)')
  else parsed.push('✅ Valid SPF record')
  for (const part of parts.slice(1)) {
    if (part === '+all') parsed.push('🔴 +all: Allows ALL senders — NOT RECOMMENDED')
    else if (part === '?all') parsed.push('🟡 ?all: Neutral policy')
    else if (part === '~all') parsed.push('🟢 ~all: Softfail — suspicious but allowed')
    else if (part === '-all') parsed.push('🟢 -all: Hard fail — only listed senders allowed')
    else if (part.startsWith('ip4:')) parsed.push(`📡 IPv4: ${part.slice(4)}`)
    else if (part.startsWith('ip6:')) parsed.push(`📡 IPv6: ${part.slice(4)}`)
    else if (part.startsWith('include:')) parsed.push(`🔗 Include: ${part.slice(8)}`)
    else if (part.startsWith('a')) parsed.push('🌐 A record match')
    else if (part.startsWith('mx')) parsed.push('📧 MX record match')
    else if (part.startsWith('redirect=')) parsed.push(`↪️ Redirect: ${part.slice(9)}`)
    else parsed.push(`  ${part}`)
  }
  return parsed
}

function parseDmarc(record: string): string[] {
  const parts = record.split(';').map(p => p.trim()).filter(Boolean)
  const parsed: string[] = []
  if (!parts.some(p => p.startsWith('v=DMARC1'))) parsed.push('⚠️ Not a valid DMARC record')
  else parsed.push('✅ Valid DMARC record')
  for (const part of parts) {
    const [key, ...val] = part.split('=')
    const value = val.join('=').trim()
    switch (key.trim().toLowerCase()) {
      case 'p': parsed.push(`🔐 Policy: ${value}`); break
      case 'rua': parsed.push(`📊 Aggregate reports: ${value}`); break
      case 'ruf': parsed.push(`📧 Forensic reports: ${value}`); break
      case 'pct': parsed.push(`🔢 Percentage: ${value}%`); break
      case 'aspf': parsed.push(`🔍 SPF alignment: ${value}`); break
      case 'adkim': parsed.push(`🔍 DKIM alignment: ${value}`); break
      case 'ri': parsed.push(`⏱️ Report interval: ${value}s`); break
      case 'fo': parsed.push(`📋 Failure reporting: ${value}`); break
      default: parsed.push(`  ${key}=${value}`)
    }
  }
  return parsed
}

function parseDkim(record: string): string[] {
  const parts = record.split(';').map(p => p.trim()).filter(Boolean)
  const parsed: string[] = []
  for (const part of parts) {
    const [key, ...val] = part.split('=')
    const value = val.join('=').trim().replace(/^"|"$/g, '')
    switch (key.trim().toLowerCase()) {
      case 'v': parsed.push(`📋 Version: ${value}`); break
      case 'k': parsed.push(`🔐 Key type: ${value}`); break
      case 'p': parsed.push(`🔑 Public key: ${value.slice(0, 40)}...`); break
      case 'g': parsed.push(`📧 Granularity: ${value}`); break
      case 'h': parsed.push(`🔢 Hash algorithms: ${value}`); break
      case 'n': parsed.push(`📝 Notes: ${value}`); break
      case 's': parsed.push(`📧 Service: ${value}`); break
      case 't': parsed.push(`🏷️ Flags: ${value}`); break
      default: parsed.push(`  ${key}=${value}`)
    }
  }
  return parsed
}

export default function EmailAuthChecker() {
  const [domain, setDomain] = useState('')
  const [selector, setSelector] = useState('default')
  const [server, setServer] = useState(DOH_SERVERS[0].url)
  const [result, setResult] = useState<DnsResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const check = async () => {
    const d = domain.trim()
    if (!d) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const txtRecords = await queryTxt(server, d)
      // SPF
      const spfRecord = txtRecords.find(r => r.startsWith('v=spf1'))
      // DMARC
      const dmarcRecords = await queryTxt(server, `_dmarc.${d}`)
      const dmarcRecord = dmarcRecords.find(r => r.startsWith('v=DMARC1'))
      // DKIM
      let dkimRecord: string | null = null
      try {
        const dkimRecords = await queryTxt(server, `${selector}._domainkey.${d}`)
        dkimRecord = dkimRecords.find(r => r.includes('v=DKIM1') || r.includes('p=')) ?? null
      } catch { /* DKIM might not exist */ }

      setResult({
        spf: spfRecord ? { record: spfRecord, parsed: parseSpf(spfRecord) } : null,
        dmarc: dmarcRecord ? { record: dmarcRecord, parsed: parseDmarc(dmarcRecord) } : null,
        dkim: dkimRecord ? { selector, record: dkimRecord, parsed: parseDkim(dkimRecord) } : null,
      })
    } catch (e) {
      setError(`DNS query failed: ${(e as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">SPF / DKIM / DMARC Checker</h2>
        <p className="text-sm text-gray-400">Query DNS-over-HTTPS for email authentication records</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="flex-1 min-w-48">
          <label className="text-sm font-medium text-gray-300 block mb-1">Domain</label>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="example.com"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="w-40">
          <label className="text-sm font-medium text-gray-300 block mb-1">DKIM Selector</label>
          <input
            value={selector}
            onChange={(e) => setSelector(e.target.value)}
            placeholder="default"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="w-40">
          <label className="text-sm font-medium text-gray-300 block mb-1">DNS Server</label>
          <select
            value={server}
            onChange={(e) => setServer(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100"
          >
            {DOH_SERVERS.map(s => (
              <option key={s.url} value={s.url}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={check}
        disabled={loading}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 self-start"
      >
        {loading ? 'Checking...' : 'Check Records'}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {result && (
        <div className="space-y-4">
          {/* SPF */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">🛡️ SPF Record</h3>
            {result.spf ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Raw Record:</span>
                  <CopyButton text={result.spf.record} />
                </div>
                <code className="block text-xs text-gray-300 bg-gray-800 rounded p-2 break-all">{result.spf.record}</code>
                <div className="space-y-1">
                  {result.spf.parsed.map((p, i) => (
                    <div key={i} className="text-sm text-gray-200">{p}</div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-red-400">No SPF record found</p>
            )}
          </div>

          {/* DMARC */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📧 DMARC Record</h3>
            {result.dmarc ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Raw Record:</span>
                  <CopyButton text={result.dmarc.record} />
                </div>
                <code className="block text-xs text-gray-300 bg-gray-800 rounded p-2 break-all">{result.dmarc.record}</code>
                <div className="space-y-1">
                  {result.dmarc.parsed.map((p, i) => (
                    <div key={i} className="text-sm text-gray-200">{p}</div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-red-400">No DMARC record found</p>
            )}
          </div>

          {/* DKIM */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">🔑 DKIM Record (selector: {result.dkim?.selector ?? selector})</h3>
            {result.dkim ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Raw Record:</span>
                  <CopyButton text={result.dkim.record} />
                </div>
                <code className="block text-xs text-gray-300 bg-gray-800 rounded p-2 break-all">{result.dkim.record}</code>
                <div className="space-y-1">
                  {result.dkim.parsed.map((p, i) => (
                    <div key={i} className="text-sm text-gray-200">{p}</div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-red-400">No DKIM record found for selector &quot;{selector}&quot;</p>
            )}
          </div>

          {/* Summary */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📊 Summary</h3>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2">
                <span>{result.spf ? '✅' : '❌'}</span>
                <span className="text-gray-200">SPF: {result.spf ? 'Configured' : 'Missing — emails may be rejected or marked as spam'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{result.dmarc ? '✅' : '❌'}</span>
                <span className="text-gray-200">DMARC: {result.dmarc ? 'Configured' : 'Missing — no email authentication policy'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{result.dkim ? '✅' : '⚠️'}</span>
                <span className="text-gray-200">DKIM: {result.dkim ? 'Configured' : 'Not found for this selector (try a different selector)'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
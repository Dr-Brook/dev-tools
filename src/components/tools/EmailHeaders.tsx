import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface ReceivedHeader {
  from?: string
  by?: string
  with?: string
  id?: string
  date?: string
}

interface ParsedHeaders {
  from?: string
  to?: string
  subject?: string
  date?: string
  dkim?: string
  spf?: string
  dmarc?: string
  receivedChain: ReceivedHeader[]
  authenticationResults?: string
}

function parseEmailHeaders(raw: string): ParsedHeaders {
  const headers: Record<string, string[]> = {}
  let currentHeader = ''

  for (const line of raw.split('\n')) {
    if (line.match(/^\s+/) && currentHeader) {
      headers[currentHeader] = (headers[currentHeader] || []).concat(line.trim())
    } else {
      const match = line.match(/^([A-Za-z-]+):\s*(.*)/)
      if (match) {
        currentHeader = match[1].toLowerCase()
        headers[currentHeader] = [...(headers[currentHeader] || []), match[2]]
      }
    }
  }

  const result: ParsedHeaders = { receivedChain: [] }

  result.from = headers.from?.join(' ')
  result.to = headers.to?.join(' ')
  result.subject = headers.subject?.join(' ')
  result.date = headers.date?.join(' ')

  // Parse Received headers
  for (const recv of (headers.received || [])) {
    const header: ReceivedHeader = {}
    const fromMatch = recv.match(/from\s+([^\s(]+)/)
    if (fromMatch) header.from = fromMatch[1]
    const byMatch = recv.match(/by\s+([^\s(]+)/)
    if (byMatch) header.by = byMatch[1]
    const withMatch = recv.match(/with\s+([^\s;]+)/)
    if (withMatch) header.with = withMatch[1]
    const idMatch = recv.match(/id\s+([^\s;]+)/)
    if (idMatch) header.id = idMatch[1]
    const dateMatch = recv.match(/;\s*(.+)$/s)
    if (dateMatch) header.date = dateMatch[1].trim()
    result.receivedChain.push(header)
  }

  // Parse Authentication-Results
  const ar = headers['authentication-results']?.join(' ')
  if (ar) {
    result.authenticationResults = ar
    const dkimMatch = ar.match(/dkim=\w+/i)
    const spfMatch = ar.match(/spf=\w+/i)
    const dmarcMatch = ar.match(/dmarc=\w+/i)
    result.dkim = dkimMatch?.[0]
    result.spf = spfMatch?.[0]
    result.dmarc = dmarcMatch?.[0]
  }

  // Also check DKIM-Signature and SPF directly
  if (headers['dkim-signature']) {
    result.dkim = result.dkim || 'present'
  }

  return result
}

export default function EmailHeaders() {
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ParsedHeaders | null>(null)

  const parse = () => {
    setParsed(parseEmailHeaders(input))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Email Header Analyzer</h2>
        <p className="text-sm text-gray-400">Parse and analyze raw email headers</p>
      </div>

      <InputPanel
        label="Raw Email Headers"
        value={input}
        onChange={setInput}
        placeholder="Paste raw email headers here..."
        rows={10}
      />

      <button
        onClick={parse}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Analyze
      </button>

      {parsed && (
        <div className="space-y-4">
          {/* Basic Info */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-3">Basic Info</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {parsed.from && <><dt className="text-sm text-gray-400">From</dt><dd className="text-sm text-gray-200 break-all">{parsed.from}</dd></>}
              {parsed.to && <><dt className="text-sm text-gray-400">To</dt><dd className="text-sm text-gray-200 break-all">{parsed.to}</dd></>}
              {parsed.subject && <><dt className="text-sm text-gray-400">Subject</dt><dd className="text-sm text-gray-200 break-all">{parsed.subject}</dd></>}
              {parsed.date && <><dt className="text-sm text-gray-400">Date</dt><dd className="text-sm text-gray-200">{parsed.date}</dd></>}
            </dl>
          </div>

          {/* Authentication */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-3">Authentication</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {parsed.dkim && (
                <div className={`rounded-lg p-3 ${parsed.dkim.includes('pass') || parsed.dkim === 'present' ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                  <div className="text-xs text-gray-400">DKIM</div>
                  <div className="text-sm font-medium text-gray-200">{parsed.dkim}</div>
                </div>
              )}
              {parsed.spf && (
                <div className={`rounded-lg p-3 ${parsed.spf.includes('pass') ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                  <div className="text-xs text-gray-400">SPF</div>
                  <div className="text-sm font-medium text-gray-200">{parsed.spf}</div>
                </div>
              )}
              {parsed.dmarc && (
                <div className={`rounded-lg p-3 ${parsed.dmarc.includes('pass') ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                  <div className="text-xs text-gray-400">DMARC</div>
                  <div className="text-sm font-medium text-gray-200">{parsed.dmarc}</div>
                </div>
              )}
            </div>
          </div>

          {/* Received Chain */}
          {parsed.receivedChain.length > 0 && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <h3 className="text-sm font-semibold text-teal-400 mb-3">Received Chain ({parsed.receivedChain.length} hops)</h3>
              <div className="space-y-2">
                {parsed.receivedChain.map((hop, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg bg-gray-800 p-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-xs font-medium text-teal-400">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap gap-2 text-xs">
                        {hop.from && <span className="text-gray-400">from <span className="text-gray-200">{hop.from}</span></span>}
                        {hop.by && <span className="text-gray-400">by <span className="text-gray-200">{hop.by}</span></span>}
                        {hop.with && <span className="text-gray-400">with <span className="text-gray-200">{hop.with}</span></span>}
                      </div>
                      {hop.date && <p className="text-xs text-gray-500 mt-0.5">{hop.date}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {parsed.authenticationResults && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-teal-400">Authentication-Results</h3>
                <CopyButton text={parsed.authenticationResults} />
              </div>
              <p className="text-xs text-gray-400 break-all font-mono">{parsed.authenticationResults}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
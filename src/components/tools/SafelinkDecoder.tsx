import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface DecodedSafelink {
  originalUrl: string
  sender?: string
  recipient?: string
  domain?: string
  timestamp?: string
  parameters: Record<string, string>
}

function decodeSafelink(url: string): DecodedSafelink | null {
  try {
    const parsed = new URL(url)
    // Outlook SafeLinks URLs typically use safelinks.protection.outlook.com
    // The original URL is in the 'url' query parameter
    const encodedUrl = parsed.searchParams.get('url')
    if (!encodedUrl) return null

    const originalUrl = decodeURIComponent(encodedUrl)
    const params: Record<string, string> = {}
    parsed.searchParams.forEach((v, k) => {
      if (k !== 'url') params[k] = v
    })

    // Try to parse timestamp
    let timestamp: string | undefined
    const data = parsed.searchParams.get('data')
    if (data) {
      try {
        // Data parameter contains base64-encoded info
        const decoded = atob(data)
        // Sometimes contains JSON
        try {
          const json = JSON.parse(decoded)
          timestamp = json.ts ? new Date(json.ts * 1000).toISOString() : undefined
        } catch {
          // Not JSON, that's fine
        }
      } catch {
        // Not base64, that's fine
      }
    }

    return {
      originalUrl,
      sender: parsed.searchParams.get('sender') || undefined,
      recipient: parsed.searchParams.get('recipient') || undefined,
      domain: parsed.searchParams.get('domain') || undefined,
      timestamp,
      parameters: params,
    }
  } catch {
    return null
  }
}

export default function SafelinkDecoder() {
  const [input, setInput] = useState('')
  const [decoded, setDecoded] = useState<DecodedSafelink | null>(null)
  const [error, setError] = useState('')

  const decode = () => {
    const url = input.trim()
    if (!url) return
    setError('')
    const result = decodeSafelink(url)
    if (result) {
      setDecoded(result)
    } else {
      setError('Could not decode. Make sure the URL is an Outlook SafeLink URL containing a "url" parameter.')
      setDecoded(null)
    }
  }

  // Also try to detect and parse any URL for non-SafeLink inspection
  const parsedUrl = (() => {
    try {
      const u = new URL(input.trim())
      const params: Record<string, string> = {}
      u.searchParams.forEach((v, k) => { params[k] = v })
      return { protocol: u.protocol, host: u.host, pathname: u.pathname, params }
    } catch {
      return null
    }
  })()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Outlook SafeLink Decoder</h2>
        <p className="text-sm text-gray-400">Decode Outlook SafeLink URLs to reveal the original destination URL</p>
      </div>

      <InputPanel
        label="SafeLink URL"
        value={input}
        onChange={setInput}
        placeholder="Paste Outlook SafeLink URL here..."
        rows={3}
      />

      <button
        onClick={decode}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Decode
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {decoded && (
        <div className="space-y-3">
          {/* Original URL */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">🔓 Original URL</h3>
              <CopyButton text={decoded.originalUrl} />
            </div>
            <p className="text-sm text-teal-300 font-mono break-all">{decoded.originalUrl}</p>
          </div>

          {/* SafeLink Parameters */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📋 SafeLink Parameters</h3>
            <div className="space-y-2">
              {decoded.sender && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-400">Sender:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-200">{decoded.sender}</span>
                    <CopyButton text={decoded.sender} />
                  </div>
                </div>
              )}
              {decoded.recipient && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-400">Recipient:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-200">{decoded.recipient}</span>
                    <CopyButton text={decoded.recipient} />
                  </div>
                </div>
              )}
              {decoded.domain && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-400">Domain:</span>
                  <span className="text-sm text-gray-200">{decoded.domain}</span>
                </div>
              )}
              {decoded.timestamp && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-gray-400">Timestamp:</span>
                  <span className="text-sm text-gray-200">{decoded.timestamp}</span>
                </div>
              )}
            </div>
          </div>

          {/* All query parameters */}
          {Object.keys(decoded.parameters).length > 0 && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <h3 className="text-sm font-semibold text-teal-400 mb-2">🔍 All Parameters</h3>
              <div className="space-y-1.5">
                {Object.entries(decoded.parameters).map(([k, v]) => (
                  <div key={k} className="flex items-start gap-2 text-xs">
                    <span className="text-gray-400 font-mono min-w-0 shrink-0">{k}=</span>
                    <span className="text-gray-200 font-mono break-all">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* General URL parser fallback */}
      {!decoded && parsedUrl && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="text-sm font-semibold text-teal-400 mb-2">🔗 URL Parsed</h3>
          <div className="space-y-1.5 text-sm">
            <div><span className="text-gray-400">Protocol:</span> <span className="text-gray-200">{parsedUrl.protocol}</span></div>
            <div><span className="text-gray-400">Host:</span> <span className="text-gray-200">{parsedUrl.host}</span></div>
            <div><span className="text-gray-400">Path:</span> <span className="text-gray-200 font-mono">{parsedUrl.pathname}</span></div>
            {Object.keys(parsedUrl.params).length > 0 && (
              <div className="mt-2">
                <span className="text-gray-400">Query params:</span>
                <div className="ml-2 space-y-1">
                  {Object.entries(parsedUrl.params).map(([k, v]) => (
                    <div key={k} className="text-xs font-mono">
                      <span className="text-teal-300">{k}</span>=<span className="text-gray-300">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
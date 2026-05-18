import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

interface ParsedURL {
  protocol: string
  hostname: string
  port: string
  pathname: string
  search: string
  hash: string
  username: string
  password: string
  params: [string, string][]
}

function parseURL(url: string): ParsedURL | null {
  try {
    const u = new URL(url)
    const params: [string, string][] = []
    u.searchParams.forEach((v, k) => params.push([k, v]))
    return {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash,
      username: u.username,
      password: u.password,
      params,
    }
  } catch {
    return null
  }
}

function reconstructURL(parts: ParsedURL): string {
  let result = parts.protocol + '//'
  if (parts.username || parts.password) {
    result += parts.username
    if (parts.password) result += ':' + parts.password
    result += '@'
  }
  result += parts.hostname
  if (parts.port) result += ':' + parts.port
  result += parts.pathname
  if (parts.params.length > 0) {
    result += '?' + parts.params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')
  }
  if (parts.hash) result += parts.hash
  return result
}

export default function UrlParser() {
  const [url, setUrl] = useState('https://example.com:8080/path/name?foo=bar&baz=qux#section')
  const [params, setParams] = useState<[string, string][]>([])
  const [editKey, setEditKey] = useState('')
  const [editValue, setEditValue] = useState('')

  const parsed = useMemo(() => parseURL(url), [url])

  const reconstructed = useMemo(() => {
    if (!parsed) return ''
    return reconstructURL({ ...parsed, params })
  }, [parsed, params])

  // sync params from parsed URL when URL changes
  useMemo(() => {
    if (parsed) setParams([...parsed.params])
  }, [parsed?.search])

  const addParam = () => {
    if (editKey) {
      setParams([...params, [editKey, editValue]])
      setEditKey('')
      setEditValue('')
    }
  }

  const removeParam = (index: number) => {
    setParams(params.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">URL</label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter a URL to parse..."
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      {parsed ? (
        <>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="mb-3 text-sm font-medium text-teal-400">URL Components</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                ['Protocol', parsed.protocol],
                ['Hostname', parsed.hostname],
                ['Port', parsed.port || '(default)'],
                ['Path', parsed.pathname],
                ['Search', parsed.search || '(none)'],
                ['Hash', parsed.hash || '(none)'],
                ['Username', parsed.username || '(none)'],
                ['Password', parsed.password || '(none)'],
              ].map(([label, value]) => (
                <div key={label as string} className="flex items-start gap-2">
                  <span className="text-gray-500 min-w-[80px]">{label}:</span>
                  <span className="text-gray-200 font-mono text-xs break-all">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="mb-3 text-sm font-medium text-teal-400">Query Parameters</h3>
            {params.length > 0 ? (
              <div className="flex flex-col gap-2">
                {params.map(([k, v], i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-teal-400 font-mono">{k}</span>
                    <span className="text-gray-500">=</span>
                    <span className="text-gray-200 font-mono">{v}</span>
                    <button onClick={() => removeParam(i)} className="ml-auto text-red-400 hover:text-red-300 text-xs">✕</button>
                    <CopyButton text={v} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No query parameters</p>
            )}

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={editKey}
                onChange={(e) => setEditKey(e.target.value)}
                placeholder="Key"
                className="flex-1 rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-600"
              />
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder="Value"
                className="flex-1 rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-600"
              />
              <button
                onClick={addParam}
                disabled={!editKey}
                className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-300">Reconstructed URL</label>
              {reconstructed && <CopyButton text={reconstructed} />}
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-200 break-all font-mono">
              {reconstructed}
            </div>
          </div>
        </>
      ) : url ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          Invalid URL
        </div>
      ) : null}
    </div>
  )
}
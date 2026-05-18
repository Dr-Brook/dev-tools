import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'] as const
const HEADERS_LIST = [
  'Accept', 'Accept-Language', 'Content-Type', 'Authorization', 'Cache-Control',
  'X-Custom-Header', 'X-Requested-With', 'Origin',
] as const

interface CorsConfig {
  origins: string[]
  methods: string[]
  headers: string[]
  credentials: boolean
  maxAge: number
}

function toNginx(config: CorsConfig): string {
  const lines: string[] = []
  lines.push('# CORS headers — nginx')
  if (config.origins.length > 0) {
    lines.push(`add_header 'Access-Control-Allow-Origin' '${config.origins.length === 1 ? config.origins[0] : '*'}' always;`)
  }
  if (config.methods.length > 0) {
    lines.push(`add_header 'Access-Control-Allow-Methods' '${config.methods.join(', ')}' always;`)
  }
  if (config.headers.length > 0) {
    lines.push(`add_header 'Access-Control-Allow-Headers' '${config.headers.join(', ')}' always;`)
  }
  if (config.credentials) {
    lines.push(`add_header 'Access-Control-Allow-Credentials' 'true' always;`)
  }
  if (config.maxAge > 0) {
    lines.push(`add_header 'Access-Control-Max-Age' '${config.maxAge}' always;`)
  }
  return lines.join('\n')
}

function toApache(config: CorsConfig): string {
  const lines: string[] = []
  lines.push('# CORS headers — Apache .htaccess')
  lines.push('<IfModule mod_headers.c>')
  if (config.origins.length > 0) {
    lines.push(`  Header set Access-Control-Allow-Origin "${config.origins.length === 1 ? config.origins[0] : '*'}"`)
  }
  if (config.methods.length > 0) {
    lines.push(`  Header set Access-Control-Allow-Methods "${config.methods.join(', ')}"`)
  }
  if (config.headers.length > 0) {
    lines.push(`  Header set Access-Control-Allow-Headers "${config.headers.join(', ')}"`)
  }
  if (config.credentials) {
    lines.push(`  Header set Access-Control-Allow-Credentials "true"`)
  }
  if (config.maxAge > 0) {
    lines.push(`  Header set Access-Control-Max-Age "${config.maxAge}"`)
  }
  lines.push('</IfModule>')
  return lines.join('\n')
}

function toHttpHeaders(config: CorsConfig): string {
  const lines: string[] = []
  if (config.origins.length > 0) {
    lines.push(`Access-Control-Allow-Origin: ${config.origins.length === 1 ? config.origins[0] : '*'}`)
  }
  if (config.methods.length > 0) {
    lines.push(`Access-Control-Allow-Methods: ${config.methods.join(', ')}`)
  }
  if (config.headers.length > 0) {
    lines.push(`Access-Control-Allow-Headers: ${config.headers.join(', ')}`)
  }
  if (config.credentials) {
    lines.push(`Access-Control-Allow-Credentials: true`)
  }
  if (config.maxAge > 0) {
    lines.push(`Access-Control-Max-Age: ${config.maxAge}`)
  }
  return lines.join('\n')
}

export default function CorsBuilder() {
  const [origins, setOrigins] = useState<string[]>(['*'])
  const [newOrigin, setNewOrigin] = useState('')
  const [methods, setMethods] = useState<string[]>(['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
  const [headers, setHeaders] = useState<string[]>(['Content-Type', 'Authorization'])
  const [newHeader, setNewHeader] = useState('')
  const [credentials, setCredentials] = useState(false)
  const [maxAge, setMaxAge] = useState(86400)
  const [outputFormat, setOutputFormat] = useState<'headers' | 'nginx' | 'apache'>('headers')

  const config: CorsConfig = { origins, methods, headers, credentials, maxAge }

  const output = outputFormat === 'headers' ? toHttpHeaders(config) : outputFormat === 'nginx' ? toNginx(config) : toApache(config)

  return (
    <div className="flex flex-col gap-4">
      {/* Origins */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-2 text-sm font-medium text-teal-400">Allowed Origins</h3>
        <div className="flex flex-wrap gap-2 mb-2">
          {origins.map((o) => (
            <span key={o} className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-3 py-1 text-sm text-gray-200">
              {o}
              <button onClick={() => setOrigins(origins.filter(x => x !== o))} className="text-red-400 hover:text-red-300">✕</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newOrigin}
            onChange={(e) => setNewOrigin(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-600"
          />
          <button
            onClick={() => { if (newOrigin) { setOrigins([...origins, newOrigin]); setNewOrigin('') } }}
            disabled={!newOrigin}
            className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      {/* Methods */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-2 text-sm font-medium text-teal-400">Allowed Methods</h3>
        <div className="flex flex-wrap gap-2">
          {METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setMethods(methods.includes(m) ? methods.filter(x => x !== m) : [...methods, m])}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                methods.includes(m) ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Headers */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-2 text-sm font-medium text-teal-400">Allowed Headers</h3>
        <div className="flex flex-wrap gap-2 mb-2">
          {headers.map((h) => (
            <span key={h} className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-3 py-1 text-sm text-gray-200">
              {h}
              <button onClick={() => setHeaders(headers.filter(x => x !== h))} className="text-red-400 hover:text-red-300">✕</button>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          {HEADERS_LIST.filter(h => !headers.includes(h)).map((h) => (
            <button
              key={h}
              onClick={() => setHeaders([...headers, h])}
              className="rounded-lg border border-gray-600 px-2 py-1 text-xs text-gray-400 hover:bg-gray-800 hover:text-gray-200"
            >
              + {h}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newHeader}
            onChange={(e) => setNewHeader(e.target.value)}
            placeholder="Custom header name"
            className="flex-1 rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-600"
          />
          <button
            onClick={() => { if (newHeader) { setHeaders([...headers, newHeader]); setNewHeader('') } }}
            disabled={!newHeader}
            className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      {/* Credentials & Max-Age */}
      <div className="grid grid-cols-2 gap-3">
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 p-3">
          <button
            role="switch"
            aria-checked={credentials}
            onClick={() => setCredentials(!credentials)}
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
              credentials ? 'bg-teal-400' : 'bg-gray-700'
            }`}
          >
            <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${credentials ? 'translate-x-4' : 'translate-x-0'}`} />
          </button>
          <span className="text-sm text-gray-300">Allow Credentials</span>
        </label>

        <div className="flex flex-col gap-1.5 rounded-lg border border-gray-700 bg-gray-900 p-3">
          <label className="text-sm text-gray-300">Max Age (seconds)</label>
          <input
            type="number"
            value={maxAge}
            onChange={(e) => setMaxAge(parseInt(e.target.value) || 0)}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100"
          />
        </div>
      </div>

      {/* Output */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">Output</label>
          <CopyButton text={output} />
        </div>
        <div className="flex gap-2 mb-2">
          {(['headers', 'nginx', 'apache'] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setOutputFormat(fmt)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                outputFormat === fmt ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {fmt === 'headers' ? 'HTTP Headers' : fmt === 'nginx' ? 'Nginx' : 'Apache'}
            </button>
          ))}
        </div>
        <textarea
          value={output}
          readOnly
          rows={8}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono"
        />
      </div>
    </div>
  )
}
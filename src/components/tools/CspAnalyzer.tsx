import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

interface Directive {
  name: string
  values: string[]
}

const KNOWN_DIRECTIVES = [
  'default-src', 'script-src', 'style-src', 'img-src', 'font-src', 'connect-src',
  'media-src', 'object-src', 'frame-src', 'child-src', 'worker-src', 'manifest-src',
  'base-uri', 'form-action', 'frame-ancestors', 'navigate-to', 'report-uri', 'report-to',
  'upgrade-insecure-requests', 'block-all-mixed-content', 'sandbox', 'nonce-', 'hash-',
] as const

const SOURCE_VALUES = [
  "'none'", "'self'", "'strict-dynamic'", "'unsafe-inline'", "'unsafe-eval'",
  'data:', 'blob:', 'https:', 'http:',
] as const

function parseCsp(header: string): Directive[] {
  const directives: Directive[] = []
  const parts = header.split(';').map(s => s.trim()).filter(Boolean)
  for (const part of parts) {
    const tokens = part.split(/\s+/)
    if (tokens.length === 0) continue
    const name = tokens[0]
    const values = tokens.slice(1)
    if (name === 'upgrade-insecure-requests' || name === 'block-all-mixed-content') {
      directives.push({ name, values: [] })
    } else {
      directives.push({ name, values })
    }
  }
  return directives
}

function analyzeCsp(directives: Directive[]): { issues: string[]; recommendations: string[] } {
  const issues: string[] = []
  const recommendations: string[] = []
  const directiveMap = new Map(directives.map(d => [d.name, d]))

  const defaultSrc = directiveMap.get('default-src')
  if (!defaultSrc) {
    issues.push('Missing default-src directive — consider adding it as a fallback')
  } else if (defaultSrc.values.includes("'none'") || defaultSrc.values.includes('*')) {
    if (defaultSrc.values.includes('*')) {
      issues.push("default-src uses wildcard (*) — this is very permissive")
    }
  }

  const scriptSrc = directiveMap.get('script-src')
  if (scriptSrc) {
    if (scriptSrc.values.includes("'unsafe-inline'")) {
      issues.push("script-src contains 'unsafe-inline' — XSS risk. Use nonces or hashes instead")
    }
    if (scriptSrc.values.includes("'unsafe-eval'")) {
      issues.push("script-src contains 'unsafe-eval' — XSS risk. Consider removing eval usage")
    }
    if (!scriptSrc.values.includes("'strict-dynamic'") && !scriptSrc.values.includes("'nonce-") && !scriptSrc.values.includes("'sha256-")) {
      recommendations.push("Consider using 'strict-dynamic' or nonces/hashes in script-src")
    }
  } else if (!defaultSrc) {
    issues.push('Missing script-src — scripts will use default-src if available')
  }

  const styleSrc = directiveMap.get('style-src')
  if (styleSrc && styleSrc.values.includes("'unsafe-inline'")) {
    issues.push("style-src contains 'unsafe-inline' — consider using nonces or hashes")
  }

  const imgSrc = directiveMap.get('img-src')
  if (!imgSrc && !defaultSrc) {
    recommendations.push('Consider adding img-src to control image sources')
  }

  const frameAncestors = directiveMap.get('frame-ancestors')
  if (!frameAncestors) {
    recommendations.push("Consider adding frame-ancestors 'none' to prevent clickjacking")
  }

  const connectSrc = directiveMap.get('connect-src')
  if (!connectSrc && !defaultSrc) {
    recommendations.push('Consider adding connect-src to restrict AJAX/WebSocket connections')
  }

  if (!directiveMap.has('upgrade-insecure-requests')) {
    recommendations.push('Consider adding upgrade-insecure-requests for HTTPS sites')
  }

  return { issues, recommendations }
}

function directivesToString(directives: Directive[]): string {
  return directives.map(d => {
    if (d.values.length === 0) return d.name
    return `${d.name} ${d.values.join(' ')}`
  }).join('; ')
}

export default function CspAnalyzer() {
  const [mode, setMode] = useState<'analyze' | 'build'>('analyze')
  const [input, setInput] = useState("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'")
  const [directives, setDirectives] = useState<Directive[]>([])

  const analyze = () => {
    setDirectives(parseCsp(input))
  }

  const analysis = directives.length > 0 ? analyzeCsp(directives) : null

  // Builder state
  const [builderDirectives, setBuilderDirectives] = useState<Directive[]>([
    { name: 'default-src', values: ["'self'"] },
    { name: 'script-src', values: ["'self'"] },
    { name: 'style-src', values: ["'self'"] },
    { name: 'img-src', values: ["'self'"] },
    { name: 'connect-src', values: ["'self'"] },
  ])
  const [newDirectiveName, setNewDirectiveName] = useState('')

  const builderOutput = directivesToString(builderDirectives)
  const builderAnalysis = analyzeCsp(builderDirectives)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 rounded-lg bg-gray-900 p-1">
        {(['analyze', 'build'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === m ? 'bg-gray-800 text-teal-400 shadow-sm' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {m === 'analyze' ? 'Analyze' : 'Build'}
          </button>
        ))}
      </div>

      {mode === 'analyze' ? (
        <>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">CSP Header</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Content-Security-Policy: default-src 'self'; ..."
              rows={4}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
            />
          </div>

          <button
            onClick={analyze}
            disabled={!input}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
          >
            Analyze CSP
          </button>

          {directives.length > 0 && (
            <>
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
                <h3 className="mb-3 text-sm font-medium text-teal-400">Parsed Directives</h3>
                <div className="flex flex-col gap-2">
                  {directives.map((d, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-teal-400 font-mono min-w-[120px]">{d.name}</span>
                      <span className="text-gray-200 font-mono">
                        {d.values.length > 0 ? d.values.join(' ') : '(no values)'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {analysis && analysis.issues.length > 0 && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                  <h3 className="mb-2 text-sm font-medium text-red-400">⚠️ Issues Found</h3>
                  <ul className="flex flex-col gap-1">
                    {analysis.issues.map((issue, i) => (
                      <li key={i} className="text-sm text-red-300">• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis && analysis.recommendations.length > 0 && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
                  <h3 className="mb-2 text-sm font-medium text-amber-400">💡 Recommendations</h3>
                  <ul className="flex flex-col gap-1">
                    {analysis.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm text-amber-300">• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="mb-3 text-sm font-medium text-teal-400">Directives</h3>
            <div className="flex flex-col gap-3">
              {builderDirectives.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-sm text-teal-400 font-mono min-w-[120px]">{d.name}</span>
                  <div className="flex flex-wrap gap-1 flex-1">
                    {d.values.map((v, vi) => (
                      <span key={vi} className="inline-flex items-center gap-1 rounded-full bg-gray-800 px-2 py-0.5 text-xs text-gray-200">
                        {v}
                        <button onClick={() => {
                          const newDir = [...builderDirectives]
                          newDir[i] = { ...d, values: d.values.filter((_, j) => j !== vi) }
                          setBuilderDirectives(newDir)
                        }} className="text-red-400 hover:text-red-300">✕</button>
                      </span>
                    ))}
                    {SOURCE_VALUES.filter(sv => !d.values.includes(sv)).map(sv => (
                      <button
                        key={sv}
                        onClick={() => {
                          const newDir = [...builderDirectives]
                          newDir[i] = { ...d, values: [...d.values, sv] }
                          setBuilderDirectives(newDir)
                        }}
                        className="rounded-lg border border-gray-600 px-1.5 py-0.5 text-xs text-gray-500 hover:bg-gray-800 hover:text-gray-300"
                      >
                        +{sv}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setBuilderDirectives(builderDirectives.filter((_, j) => j !== i))}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <select
                value={newDirectiveName}
                onChange={(e) => setNewDirectiveName(e.target.value)}
                className="rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100"
              >
                <option value="">Add directive...</option>
                {KNOWN_DIRECTIVES.filter(d => !builderDirectives.some(bd => bd.name === d)).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (newDirectiveName) {
                    setBuilderDirectives([...builderDirectives, { name: newDirectiveName, values: ["'self'"] }])
                    setNewDirectiveName('')
                  }
                }}
                disabled={!newDirectiveName}
                className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </div>

          {builderAnalysis.issues.length > 0 && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
              {builderAnalysis.issues.map((issue, i) => (
                <p key={i} className="text-xs text-red-300">⚠️ {issue}</p>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-300">Generated CSP Header</label>
              <CopyButton text={builderOutput} />
            </div>
            <textarea
              value={builderOutput}
              readOnly
              rows={4}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono"
            />
          </div>
        </>
      )}
    </div>
  )
}
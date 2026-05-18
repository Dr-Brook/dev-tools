import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface Operation {
  id: string
  type: string
  label: string
}

const AVAILABLE_OPS = [
  { type: 'base64-encode', label: 'Base64 Encode' },
  { type: 'base64-decode', label: 'Base64 Decode' },
  { type: 'base32-encode', label: 'Base32 Encode' },
  { type: 'base32-decode', label: 'Base32 Decode' },
  { type: 'hex-encode', label: 'To Hex' },
  { type: 'hex-decode', label: 'From Hex' },
  { type: 'binary-encode', label: 'To Binary' },
  { type: 'binary-decode', label: 'From Binary' },
  { type: 'url-encode', label: 'URL Encode' },
  { type: 'url-decode', label: 'URL Decode' },
  { type: 'html-encode', label: 'HTML Encode' },
  { type: 'html-decode', label: 'HTML Decode' },
  { type: 'hex-dump', label: 'Hex Dump' },
  { type: 'reverse', label: 'Reverse' },
  { type: 'uppercase', label: 'Uppercase' },
  { type: 'lowercase', label: 'Lowercase' },
  { type: 'trim', label: 'Trim Whitespace' },
  { type: 'remove-nulls', label: 'Remove Null Bytes' },
  { type: 'pem-parse', label: 'PEM Parse' },
]

function base32Encode(str: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const bytes = new TextEncoder().encode(str)
  let bits = ''
  for (const b of bytes) bits += b.toString(2).padStart(8, '0')
  while (bits.length % 5 !== 0) bits += '0'
  let result = ''
  for (let i = 0; i < bits.length; i += 5) {
    result += alphabet[parseInt(bits.slice(i, i + 5), 2)]
  }
  while (result.length % 8 !== 0) result += '='
  return result
}

function base32Decode(str: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const clean = str.replace(/=+$/, '').toUpperCase()
  let bits = ''
  for (const c of clean) {
    const idx = alphabet.indexOf(c)
    if (idx === -1) throw new Error(`Invalid Base32 character: ${c}`)
    bits += idx.toString(2).padStart(5, '0')
  }
  const bytes: number[] = []
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2))
  }
  return new TextDecoder().decode(new Uint8Array(bytes))
}

function hexDump(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const lines: string[] = []
  for (let offset = 0; offset < bytes.length; offset += 16) {
    const slice = bytes.slice(offset, offset + 16)
    const hex = Array.from(slice).map(b => b.toString(16).padStart(2, '0')).join(' ')
    const ascii = Array.from(slice).map(b => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.').join('')
    lines.push(`${offset.toString(16).padStart(8, '0')}  ${hex.padEnd(48)}  |${ascii}|`)
  }
  return lines.join('\n')
}

function pemParse(input: string): string {
  const lines = input.trim().split('\n')
  const result: string[] = []
  let inBlock = false
  let blockType = ''
  let b64Data = ''
  let headerLines: string[] = []

  for (const line of lines) {
    if (line.startsWith('-----BEGIN')) {
      inBlock = true
      blockType = line.replace(/-----BEGIN (.*)-----/, '$1').trim()
      b64Data = ''
      headerLines = []
      result.push(`📦 PEM Block: ${blockType}`)
    } else if (line.startsWith('-----END')) {
      inBlock = false
      result.push(`   Base64 length: ${b64Data.length} chars`)
      try {
        const decoded = atob(b64Data)
        result.push(`   Decoded length: ${decoded.length} bytes`)
        if (headerLines.length > 0) result.push(`   Header: ${headerLines.join('; ')}`)
        const firstBytes = [...decoded.slice(0, 32)].map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ')
        result.push(`   First bytes: ${firstBytes}${decoded.length > 32 ? ' ...' : ''}`)
      } catch {
        result.push('   ⚠️ Invalid base64 data')
      }
      result.push('')
    } else if (inBlock) {
      if (line.includes(':') && !b64Data) {
        headerLines.push(line.trim())
      } else {
        b64Data += line.trim()
      }
    } else {
      result.push(line)
    }
  }
  return result.join('\n') || 'No PEM blocks found'
}

async function applyOp(input: string, op: Operation): Promise<string> {
  switch (op.type) {
    case 'base64-encode':
      return btoa(unescape(encodeURIComponent(input)))
    case 'base64-decode':
      return decodeURIComponent(escape(atob(input.trim())))
    case 'base32-encode':
      return base32Encode(input)
    case 'base32-decode':
      return base32Decode(input)
    case 'hex-encode': {
      const bytes = new TextEncoder().encode(input)
      return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ')
    }
    case 'hex-decode': {
      const hexStr = input.replace(/\s/g, '')
      const arr = new Uint8Array(hexStr.length / 2)
      for (let i = 0; i < hexStr.length; i += 2) {
        arr[i / 2] = parseInt(hexStr.slice(i, i + 2), 16)
      }
      return new TextDecoder().decode(arr)
    }
    case 'binary-encode':
      return Array.from(new TextEncoder().encode(input)).map(b => b.toString(2).padStart(8, '0')).join(' ')
    case 'binary-decode': {
      const bins = input.trim().split(/\s+/)
      return new TextDecoder().decode(new Uint8Array(bins.map(b => parseInt(b, 2))))
    }
    case 'url-encode':
      return encodeURIComponent(input)
    case 'url-decode':
      return decodeURIComponent(input)
    case 'html-encode':
      return input.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c))
    case 'html-decode': {
      const el = document.createElement('div')
      el.innerHTML = input
      return el.textContent ?? ''
    }
    case 'hex-dump':
      return hexDump(input)
    case 'reverse':
      return [...input].reverse().join('')
    case 'uppercase':
      return input.toUpperCase()
    case 'lowercase':
      return input.toLowerCase()
    case 'trim':
      return input.trim()
    case 'remove-nulls':
      return input.replace(/\0/g, '')
    case 'pem-parse':
      return pemParse(input)
    default:
      return input
  }
}

let opCounter = 0

export default function CyberchefOps() {
  const [input, setInput] = useState('')
  const [ops, setOps] = useState<Operation[]>([])
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const addOp = (type: string) => {
    const label = AVAILABLE_OPS.find(o => o.type === type)?.label ?? type
    setOps(prev => [...prev, { id: `${type}-${opCounter++}`, type, label }])
  }

  const removeOp = (id: string) => {
    setOps(prev => prev.filter(o => o.id !== id))
  }

  const moveOp = (id: string, dir: -1 | 1) => {
    setOps(prev => {
      const idx = prev.findIndex(o => o.id === id)
      if (idx < 0) return prev
      const newIdx = idx + dir
      if (newIdx < 0 || newIdx >= prev.length) return prev
      const next = [...prev]
      const tmp = next[idx]
      next[idx] = next[newIdx]
      next[newIdx] = tmp
      return next
    })
  }

  const run = async () => {
    if (!input) { setOutput(''); return }
    setError('')
    try {
      let current = input
      for (const op of ops) {
        current = await applyOp(current, op)
      }
      setOutput(current)
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">CyberChef Operations</h2>
        <p className="text-sm text-gray-400">Chain operations: encode, decode, transform, and analyze</p>
      </div>

      <InputPanel
        label="Input"
        value={input}
        onChange={setInput}
        placeholder="Enter text to transform..."
        rows={4}
      />

      {/* Operation builder */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="text-sm font-semibold text-teal-400 mb-2">Operation Chain</h3>

        {/* Available operations */}
        <div className="flex flex-wrap gap-1 mb-3">
          {AVAILABLE_OPS.map(op => (
            <button
              key={op.type}
              onClick={() => addOp(op.type)}
              className="rounded bg-gray-800 px-2 py-1 text-xs text-gray-300 hover:bg-gray-700 hover:text-teal-300 transition-colors"
            >
              + {op.label}
            </button>
          ))}
        </div>

        {/* Active operations */}
        {ops.length > 0 ? (
          <div className="space-y-1.5">
            {ops.map((op, i) => (
              <div key={op.id} className="flex items-center gap-2 rounded bg-gray-800 px-3 py-1.5">
                <span className="text-xs text-gray-500">{i + 1}.</span>
                <span className="text-sm text-gray-200 flex-1">{op.label}</span>
                <button onClick={() => moveOp(op.id, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-200 disabled:opacity-30 text-xs">↑</button>
                <button onClick={() => moveOp(op.id, 1)} disabled={i === ops.length - 1} className="text-gray-400 hover:text-gray-200 disabled:opacity-30 text-xs">↓</button>
                <button onClick={() => removeOp(op.id)} className="text-red-400 hover:text-red-300 text-xs">✕</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500">Click operations above to add them to the chain</p>
        )}
      </div>

      <button
        onClick={run}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        ▶ Run Chain
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {output && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-teal-400">Output</h3>
            <CopyButton text={output} />
          </div>
          <pre className="whitespace-pre-wrap break-all text-sm text-gray-100 font-mono max-h-80 overflow-y-auto">
            {output}
          </pre>
        </div>
      )}
    </div>
  )
}
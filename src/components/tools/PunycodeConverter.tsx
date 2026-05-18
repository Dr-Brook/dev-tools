import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

// Pure JS punycode implementation (RFC 3492)
function unicodeToPunycode(input: string): string {
  // Split on dots to handle domain parts
  const labels = input.split('.')
  return labels.map(label => {
    if (/^[\x00-\x7F]*$/.test(label)) return label
    return 'xn--' + encodePunycode(label)
  }).join('.')
}

function punycodeToUnicode(input: string): string {
  const labels = input.split('.')
  return labels.map(label => {
    if (label.toLowerCase().startsWith('xn--')) {
      return decodePunycode(label.slice(4))
    }
    return label
  }).join('.')
}

function encodePunycode(input: string): string {
  let n = 0x80
  let delta = 0
  let bias = 72
  let output = ''
  const basicChars: string[] = []
  const encoded: number[] = []

  // Separate basic (ASCII) and non-basic characters
  for (const ch of input) {
    const cp = ch.codePointAt(0)!
    if (cp < 0x80) basicChars.push(ch)
    else encoded.push(cp)
  }

  output = basicChars.join('')
  let h = basicChars.length
  const b = h

  if (b > 0) output += '-'

  while (encoded.length > 0) {
    let m = Math.min(...encoded)
    delta += (m - n) * (h + 1)
    n = m

    for (const ch of input) {
      const cp = ch.codePointAt(0)!
      if (cp < n) delta++
      if (cp === n) {
        let q = delta
        for (let k = 36; ; k += 36) {
          const t = k <= bias ? 5 : k >= bias + 26 ? 26 : k - bias
          if (q < t) break
          output += String.fromCharCode(encodeDigit(t + (q - t) % (36 - t)))
          q = Math.floor((q - t) / (36 - t))
        }
        output += String.fromCharCode(encodeDigit(q))
        bias = adaptBias(delta, h + 1, h === b)
        delta = 0
        h++
      }
    }
    delta++
    n++

    // Remove processed code point
    const idx = encoded.indexOf(m)
    if (idx !== -1) encoded.splice(idx, 1)
  }

  return output
}

function decodePunycode(input: string): string {
  let n = 0x80
  let bias = 72
  let output = ''

  const delimIdx = input.lastIndexOf('-')
  let pos = delimIdx >= 0 ? delimIdx + 1 : 0

  // Basic characters
  for (let i = 0; i < (delimIdx >= 0 ? delimIdx : 0); i++) {
    output += input[i]
  }

  let h = [...output].length
  let cp = h + 1

  while (pos < input.length) {
    let oldi = pos
    let w = 1
    for (let k = 36; ; k += 36) {
      if (pos >= input.length) break
      const digit = decodeDigit(input.charCodeAt(pos))
      pos++
      cp += digit * w
      const t = k <= bias ? 5 : k >= bias + 26 ? 26 : k - bias
      if (digit < t) break
      w *= (36 - t)
    }
    bias = adaptBias(cp - oldi, h, h === [...output].length)
    n += Math.floor((cp - oldi) / h)
    h++
    output += String.fromCodePoint(n)
  }

  return output
}

function encodeDigit(d: number): number {
  return d + 22 + 75 * (d < 26 ? 1 : 0)
}

function decodeDigit(cp: number): number {
  if (cp >= 48 && cp <= 57) return cp - 22 // 0-9
  if (cp >= 65 && cp <= 90) return cp - 65 // A-Z
  if (cp >= 97 && cp <= 122) return cp - 97 // a-z
  return cp
}

function adaptBias(delta: number, numpoints: number, first: boolean): number {
  let S = first ? Math.floor(delta / 700) : Math.floor(delta / 2)
  delta += Math.floor(S / numpoints)
  let k = 0
  while (delta > 35 * 26) {
    delta = Math.floor(delta / 35)
    k += 36
  }
  k += Math.floor((36 * delta) / (delta + 38))
  return k
}

const TABS = [
  { id: 'toPunycode', label: 'Unicode → Punycode' },
  { id: 'toUnicode', label: 'Punycode → Unicode' },
]

export default function PunycodeConverter() {
  const [activeTab, setActiveTab] = useState('toPunycode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const convert = () => {
    setError('')
    if (!input.trim()) { setOutput(''); return }
    try {
      if (activeTab === 'toPunycode') {
        setOutput(unicodeToPunycode(input))
      } else {
        setOutput(punycodeToUnicode(input))
      }
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Punycode Converter</h2>
        <p className="text-sm text-gray-400">Convert internationalized domain names (IDN)</p>
      </div>

      <TabSwitcher tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      <InputPanel
        label={activeTab === 'toPunycode' ? 'Unicode Domain' : 'Punycode Domain'}
        value={input}
        onChange={setInput}
        placeholder={activeTab === 'toPunycode' ? 'e.g. münchen.de' : 'e.g. xn--mnchen-3ya.de'}
        rows={2}
      />

      <button
        onClick={convert}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Convert
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {output && (
        <OutputPanel
          label={activeTab === 'toPunycode' ? 'Punycode' : 'Unicode'}
          value={output}
          rows={2}
        />
      )}
    </div>
  )
}
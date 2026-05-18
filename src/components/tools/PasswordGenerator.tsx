import { useState, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'

const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  ambiguous: 'Il1O0o',
}

const PRONOUNCEABLE_SYLLABLES = {
  consonants: 'bcdfghjklmnprstvwyz',
  vowels: 'aeiou',
  digraphs: ['th', 'he', 'in', 'er', 'an', 'on', 'en', 'at', 'es', 'ed', 'or', 'ng', 'al', 'ti', 'te', 'is', 'it', 're', 'st'],
}

function generatePassword(length: number, options: { uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean }, excludeAmbiguous: boolean, pronounceable: boolean): string {
  if (pronounceable) {
    return generatePronounceable(length)
  }

  let charset = ''
  if (options.uppercase) charset += CHARS.uppercase
  if (options.lowercase) charset += CHARS.lowercase
  if (options.numbers) charset += CHARS.numbers
  if (options.symbols) charset += CHARS.symbols

  if (excludeAmbiguous) {
    charset = charset.split('').filter(c => !CHARS.ambiguous.includes(c)).join('')
  }

  if (!charset) charset = CHARS.lowercase + CHARS.numbers

  const array = new Uint32Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, n => charset[n % charset.length]).join('')
}

function generatePronounceable(length: number): string {
  const { consonants, vowels, digraphs } = PRONOUNCEABLE_SYLLABLES
  let result = ''
  const array = new Uint32Array(length)
  crypto.getRandomValues(array)

  let i = 0
  while (result.length < length && i < array.length) {
    const rand = array[i] % 3
    if (rand === 0) {
      // consonant-vowel
      result += consonants[array[i] % consonants.length]
      i++
      if (i < array.length) {
        result += vowels[array[i] % vowels.length]
      }
    } else if (rand === 1) {
      // digraph
      result += digraphs[array[i] % digraphs.length]
    } else {
      // vowel-consonant
      result += vowels[array[i] % vowels.length]
      i++
      if (i < array.length) {
        result += consonants[array[i] % consonants.length]
      }
    }
    i++
  }

  return result.slice(0, length)
}

function calculateEntropy(length: number, charsetSize: number): number {
  return Math.round(length * Math.log2(charsetSize) * 10) / 10
}

export default function PasswordGenerator() {
  const [length, setLength] = useState(16)
  const [uppercase, setUppercase] = useState(true)
  const [lowercase, setLowercase] = useState(true)
  const [numbers, setNumbers] = useState(true)
  const [symbols, setSymbols] = useState(false)
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false)
  const [pronounceable, setPronounceable] = useState(false)
  const [bulkCount, setBulkCount] = useState(1)
  const [passwords, setPasswords] = useState<string[]>([])

  const generate = useCallback(() => {
    const pwds = Array.from({ length: bulkCount }, () =>
      generatePassword(length, { uppercase, lowercase, numbers, symbols }, excludeAmbiguous, pronounceable)
    )
    setPasswords(pwds)
  }, [length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, pronounceable, bulkCount])

  let charsetSize = 0
  if (uppercase) charsetSize += CHARS.uppercase.length
  if (lowercase) charsetSize += CHARS.lowercase.length
  if (numbers) charsetSize += CHARS.numbers.length
  if (symbols) charsetSize += CHARS.symbols.length
  if (excludeAmbiguous) charsetSize -= CHARS.ambiguous.length
  const entropy = calculateEntropy(length, charsetSize || 1)

  const strengthLabel = entropy < 40 ? 'Weak' : entropy < 60 ? 'Fair' : entropy < 80 ? 'Strong' : entropy < 100 ? 'Very Strong' : 'Excellent'
  const strengthColor = entropy < 40 ? 'text-red-400' : entropy < 60 ? 'text-yellow-400' : entropy < 80 ? 'text-teal-400' : 'text-green-400'

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Password Generator</h2>
        <p className="text-sm text-gray-400">Generate secure random passwords with entropy calculation</p>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-300">Length: {length}</label>
        <input
          type="range"
          min={4}
          max={128}
          value={length}
          onChange={(e) => setLength(parseInt(e.target.value))}
          className="flex-1 accent-teal-400"
        />
        <input
          type="number"
          min={4}
          max={128}
          value={length}
          onChange={(e) => setLength(Math.max(4, Math.min(128, parseInt(e.target.value) || 4)))}
          className="w-16 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-100 text-center"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {[
          { label: 'Uppercase (A-Z)', value: uppercase, setter: setUppercase },
          { label: 'Lowercase (a-z)', value: lowercase, setter: setLowercase },
          { label: 'Numbers (0-9)', value: numbers, setter: setNumbers },
          { label: 'Symbols (!@#$...)', value: symbols, setter: setSymbols },
          { label: 'Exclude Ambiguous', value: excludeAmbiguous, setter: setExcludeAmbiguous },
          { label: 'Pronounceable', value: pronounceable, setter: setPronounceable },
        ].map(opt => (
          <label key={opt.label} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={opt.value}
              onChange={(e) => opt.setter(e.target.checked)}
              className="h-4 w-4 rounded border-gray-600 bg-gray-900 text-teal-400 focus:ring-teal-400/50"
            />
            <span className="text-sm text-gray-300">{opt.label}</span>
          </label>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-300">Bulk: {bulkCount}</label>
        <input
          type="range"
          min={1}
          max={100}
          value={bulkCount}
          onChange={(e) => setBulkCount(parseInt(e.target.value))}
          className="flex-1 accent-teal-400"
        />
        <input
          type="number"
          min={1}
          max={100}
          value={bulkCount}
          onChange={(e) => setBulkCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
          className="w-16 rounded-lg border border-gray-700 bg-gray-900 px-2 py-1 text-sm text-gray-100 text-center"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={generate}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Generate
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">Entropy:</span>
          <span className={`text-sm font-medium ${strengthColor}`}>{entropy} bits ({strengthLabel})</span>
        </div>
      </div>

      {passwords.length > 0 && (
        <div className="space-y-2">
          {passwords.map((pwd, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 p-3">
              <code className="flex-1 text-sm font-mono text-teal-300 break-all">{pwd}</code>
              <CopyButton text={pwd} />
            </div>
          ))}
          {passwords.length > 1 && (
            <div className="flex justify-end">
              <CopyButton text={passwords.join('\n')} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
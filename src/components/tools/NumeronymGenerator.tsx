import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

const COMMON_NUMERONYMS: Record<string, string> = {
  a11y: 'accessibility',
  a16z: 'Andreessen Horowitz',
  b2b: 'business to business',
  b2c: 'business to consumer',
  c14n: 'canonicalization',
  c4i: 'command and control',
  d3: 'data-driven decisions',
  e2e: 'end to end',
  g11n: 'globalization',
  i18n: 'internationalization',
  k8s: 'Kubernetes',
  l10n: 'localization',
  l17n: 'legalization',
  m8n: 'mathematician',
  n11n: 'nationalization',
  o11y: 'observability',
  p13n: 'personalization',
  p2p: 'peer to peer',
  s11n: 'serialization',
  t9n: 'translation',
  v12n: 'virtualization',
  w3c: 'World Wide Web Consortium',
  w3: 'World Wide Web',
}

function wordToNumeronym(word: string): string {
  if (word.length <= 3) return word
  return word[0] + (word.length - 2) + word[word.length - 1]
}

function numeronymToPossibilities(numeronym: string): string[] {
  // Try to find in known list
  const lower = numeronym.toLowerCase()
  if (COMMON_NUMERONYMS[lower]) return [COMMON_NUMERONYMS[lower]]

  // Can't reverse-engineer arbitrary numeronyms, but show the pattern
  const match = numeronym.match(/^(\D)(\d+)(\D)$/)
  if (match) {
    const [, first, numStr, last] = match
    const num = parseInt(numStr)
    return [`Word starting with '${first}', ending with '${last}', with ${num} characters in between (total ${num + 2} characters)`]
  }

  return ['Enter a numeronym like "i18n" or "k8s" to look it up']
}

export default function NumeronymGenerator() {
  const [wordInput, setWordInput] = useState('')
  const [numeronymInput, setNumeronymInput] = useState('')
  const [mode, setMode] = useState<'generate' | 'lookup'>('generate')

  const generatedNumeronym = wordInput.trim() ? wordToNumeronym(wordInput.trim()) : ''
  const possibilities = numeronymInput.trim() ? numeronymToPossibilities(numeronymInput.trim()) : []

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Numeronym Generator</h2>
        <p className="text-sm text-gray-400">Generate numeronyms (i18n, k8s, a11y) and look them up</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('generate')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            mode === 'generate' ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Word → Numeronym
        </button>
        <button
          onClick={() => setMode('lookup')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            mode === 'lookup' ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Numeronym → Word
        </button>
      </div>

      {mode === 'generate' ? (
        <>
          <InputPanel
            label="Word"
            value={wordInput}
            onChange={setWordInput}
            placeholder="e.g. internationalization"
            rows={1}
          />
          {generatedNumeronym && generatedNumeronym !== wordInput && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-gray-400 uppercase">Numeronym</span>
                  <div className="text-3xl font-mono text-teal-400 mt-1">{generatedNumeronym}</div>
                </div>
                <CopyButton text={generatedNumeronym} />
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <InputPanel
            label="Numeronym"
            value={numeronymInput}
            onChange={setNumeronymInput}
            placeholder="e.g. i18n, k8s, a11y"
            rows={1}
          />
          {possibilities.length > 0 && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              {possibilities.map((p, i) => (
                <div key={i} className="text-sm text-teal-300 font-mono">
                  {COMMON_NUMERONYMS[numeronymInput.toLowerCase()] ? (
                    <div className="flex items-center justify-between">
                      <span>{p}</span>
                      <CopyButton text={p} />
                    </div>
                  ) : (
                    <span>{p}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Common numeronyms reference */}
      <div>
        <h3 className="text-sm font-semibold text-teal-400 mb-2">Common Numeronyms</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {Object.entries(COMMON_NUMERONYMS).map(([abbrev, full]) => (
            <div key={abbrev} className="flex items-center justify-between rounded-lg bg-gray-900 border border-gray-800 px-3 py-1.5">
              <span className="font-mono text-teal-300 text-sm">{abbrev}</span>
              <span className="text-xs text-gray-400">{full}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
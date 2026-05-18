import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import { sha256, sha512, sha1 } from '../../lib/hash'

export default function HashGenerator() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!input) return
    setLoading(true)
    try {
      const [s1, s256, s512] = await Promise.all([sha1(input), sha256(input), sha512(input)])
      setHashes({ 'SHA-1': s1, 'SHA-256': s256, 'SHA-512': s512 })
    } catch {
      setHashes({ error: 'Failed to generate hash' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Enter text to hash..."
        rows={4}
      />

      <button
        onClick={generate}
        disabled={loading || !input}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Generating...' : 'Generate Hashes'}
      </button>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        ⚠️ SHA-1 and MD5 are not cryptographically secure. MD5 is not supported by Web Crypto API. Only SHA-256 and SHA-512 are recommended for security use.
      </div>

      {hashes && !hashes.error && Object.keys(hashes).length > 0 && (
        <div className="flex flex-col gap-3">
          {Object.entries(hashes).map(([algo, hash]) => (
            <div key={algo} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">{algo}</span>
                <CopyButton text={hash} />
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-200 break-all font-mono">
                {hash}
              </div>
            </div>
          ))}
        </div>
      )}

      {hashes.error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {hashes.error}
        </div>
      )}
    </div>
  )
}
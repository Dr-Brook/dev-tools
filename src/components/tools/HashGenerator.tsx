import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import { sha256, sha512, sha1, sha224, sha384, md5, sha3, ripemd160 } from '../../lib/hash'

export default function HashGenerator() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!input) return
    setLoading(true)
    try {
      const [s1, s224, s256, s384, s512] = await Promise.all([
        sha1(input),
        sha224(input),
        sha256(input),
        sha384(input),
        sha512(input),
      ])
      const m5 = md5(input)
      const sha3_256 = sha3(input, 256)
      const sha3_384 = sha3(input, 384)
      const sha3_512 = sha3(input, 512)
      const rip = ripemd160(input)

      setHashes({
        'MD5': m5,
        'SHA-1': s1,
        'SHA-224': s224,
        'SHA-256': s256,
        'SHA-384': s384,
        'SHA-512': s512,
        'SHA3-256': sha3_256,
        'SHA3-384': sha3_384,
        'SHA3-512': sha3_512,
        'RIPEMD-160': rip,
      })
    } catch (e) {
      setHashes({ error: `Failed to generate hash: ${e instanceof Error ? e.message : String(e)}` })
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
        ⚠️ MD5, SHA-1, and RIPEMD-160 are not cryptographically secure. Use SHA-256+ for security. All algorithms work on HTTP via pure JS fallbacks.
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
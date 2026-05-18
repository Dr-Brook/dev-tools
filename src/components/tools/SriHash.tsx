import { useState } from 'react'
import CopyButton from '../shared/CopyButton'
import { sha256, sha384, sha512 } from '../../lib/hash'

export default function SriHash() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!input) return
    setLoading(true)
    try {
      const [sha256Hash, sha384Hash, sha512Hash] = await Promise.all([
        sha256(input),
        sha384(input),
        sha512(input),
      ])
      setHashes({
        'sha256': `sha256-${sha256Hash}`,
        'sha384': `sha384-${sha384Hash}`,
        'sha512': `sha512-${sha512Hash}`,
      })
    } catch (e) {
      setHashes({ error: `Failed: ${e instanceof Error ? e.message : String(e)}` })
    } finally {
      setLoading(false)
    }
  }

  const handleFile = (content: string) => {
    setInput(content)
  }

  const scriptTag = hashes.sha256
    ? `<script src="example.js" integrity="${hashes.sha256}" crossorigin="anonymous"></script>`
    : ''
  const linkTag = hashes.sha256
    ? `<link rel="stylesheet" href="example.css" integrity="${hashes.sha256}" crossorigin="anonymous">`
    : ''

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">File Content</label>
          <label className="cursor-pointer text-xs text-teal-400 hover:text-teal-300">
            Upload file
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) {
                  const reader = new FileReader()
                  reader.onload = () => handleFile(reader.result as string)
                  reader.readAsText(f)
                }
              }}
            />
          </label>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste file content or upload a file..."
          rows={6}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 font-mono placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <button
        onClick={generate}
        disabled={loading || !input}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
      >
        {loading ? 'Generating...' : 'Generate SRI Hash'}
      </button>

      {hashes && !hashes.error && Object.keys(hashes).length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-teal-400">Subresource Integrity Values</h3>
          {Object.entries(hashes).map(([algo, hash]) => (
            <div key={algo} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-300">{algo.toUpperCase()}</span>
                <CopyButton text={hash} />
              </div>
              <div className="text-sm text-gray-200 font-mono break-all">{hash}</div>
            </div>
          ))}

          {scriptTag && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">Script Tag Example</span>
                <CopyButton text={scriptTag} />
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-teal-400 font-mono break-all">
                {scriptTag}
              </div>
            </div>
          )}

          {linkTag && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">Link Tag Example</span>
                <CopyButton text={linkTag} />
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-teal-400 font-mono break-all">
                {linkTag}
              </div>
            </div>
          )}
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
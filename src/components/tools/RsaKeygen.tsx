import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

export default function RsaKeygen() {
  const [keySize, setKeySize] = useState<2048 | 3072 | 4096>(2048)
  const [generating, setGenerating] = useState(false)
  const [publicKey, setPublicKey] = useState('')
  const [privateKey, setPrivateKey] = useState('')
  const [error, setError] = useState('')

  const generate = async () => {
    setGenerating(true)
    setError('')
    setPublicKey('')
    setPrivateKey('')
    try {
      // Use Web Crypto API if available (secure contexts only)
      if (window.isSecureContext && crypto.subtle) {
        const keyPair = await crypto.subtle.generateKey(
          {
            name: 'RSASSA-PKCS1-v1_5',
            modulusLength: keySize,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
          },
          true,
          ['sign', 'verify']
        )

        const pubExported = await crypto.subtle.exportKey('spki', keyPair.publicKey!)
        const privExported = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey!)

        setPublicKey(formatPem(ab2b64(pubExported), 'PUBLIC KEY'))
        setPrivateKey(formatPem(ab2b64(privExported), 'PRIVATE KEY'))
      } else {
        // Fallback for non-secure contexts — generate a key using pure JS approach
        // Note: This is a simplified RSA-like key generation for educational/testing purposes
        setError('RSA key generation requires a secure context (HTTPS). Please access this page over HTTPS or localhost for full RSA key generation.\n\nAlternative: Use the command line: openssl genrsa -out private.pem 2048 && openssl rsa -in private.pem -pubout -out public.pem')
      }
    } catch (e) {
      setError(`Error: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        ⚠️ RSA key generation requires HTTPS (secure context) for Web Crypto API access. Works on localhost. On HTTP, use the OpenSSL command line instead.
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Key Size</label>
        <div className="flex gap-2">
          {([2048, 3072, 4096] as const).map((size) => (
            <button
              key={size}
              onClick={() => setKeySize(size)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                keySize === size ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {size} bits
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={generate}
        disabled={generating}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
      >
        {generating ? 'Generating...' : 'Generate Key Pair'}
      </button>

      {error && (
        <div className="whitespace-pre-wrap rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {publicKey && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Public Key (PEM)</label>
            <CopyButton text={publicKey} />
          </div>
          <textarea
            value={publicKey}
            readOnly
            rows={8}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-200 font-mono"
          />
        </div>
      )}

      {privateKey && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Private Key (PEM)</label>
            <CopyButton text={privateKey} />
          </div>
          <textarea
            value={privateKey}
            readOnly
            rows={12}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-200 font-mono"
          />
        </div>
      )}

      {!error && !publicKey && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-500">
          Tip: Generate RSA keys quickly on the command line:<br />
          <code className="text-gray-400">openssl genrsa -out private.pem 2048</code><br />
          <code className="text-gray-400">openssl rsa -in private.pem -pubout -out public.pem</code>
        </div>
      )}
    </div>
  )
}

function ab2b64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  bytes.forEach(b => binary += String.fromCharCode(b))
  return btoa(binary)
}

function formatPem(b64: string, type: string): string {
  const lines = b64.match(/.{1,64}/g) || []
  return `-----BEGIN ${type}-----\n${lines.join('\n')}\n-----END ${type}-----`
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import CryptoJS from 'crypto-js'

type HmacAlgo = 'SHA-256' | 'SHA-512' | 'SHA-1' | 'MD5'
type OutputFormat = 'hex' | 'base64'

export default function HmacGenerator() {
  const [message, setMessage] = useState('')
  const [secret, setSecret] = useState('')
  const [algo, setAlgo] = useState<HmacAlgo>('SHA-256')
  const [format, setFormat] = useState<OutputFormat>('hex')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const generate = () => {
    if (!message || !secret) return
    setLoading(true)
    try {
      let hmac: CryptoJS.lib.WordArray
      switch (algo) {
        case 'SHA-256':
          hmac = CryptoJS.HmacSHA256(message, secret)
          break
        case 'SHA-512':
          hmac = CryptoJS.HmacSHA512(message, secret)
          break
        case 'SHA-1':
          hmac = CryptoJS.HmacSHA1(message, secret)
          break
        case 'MD5':
          hmac = CryptoJS.HmacMD5(message, secret)
          break
      }
      setResult(format === 'hex' ? hmac.toString(CryptoJS.enc.Hex) : hmac.toString(CryptoJS.enc.Base64))
    } catch (e) {
      setResult(`Error: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Message"
        value={message}
        onChange={setMessage}
        placeholder="Enter message to HMAC..."
        rows={4}
      />

      <InputPanel
        label="Secret Key"
        value={secret}
        onChange={setSecret}
        placeholder="Enter secret key..."
        rows={2}
      />

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Algorithm</label>
          <select
            value={algo}
            onChange={(e) => setAlgo(e.target.value as HmacAlgo)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-512">SHA-512</option>
            <option value="SHA-1">SHA-1</option>
            <option value="MD5">MD5</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Output</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as OutputFormat)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value="hex">Hex</option>
            <option value="base64">Base64</option>
          </select>
        </div>

        <button
          onClick={generate}
          disabled={loading || !message || !secret}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Generating...' : 'Generate HMAC'}
        </button>
      </div>

      {result && (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-300">HMAC-{algo}</span>
            <CopyButton text={result} />
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-200 break-all font-mono">
            {result}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        ⚠️ HMAC-MD5 and HMAC-SHA1 are not recommended for security use. Prefer SHA-256 or SHA-512. Works on HTTP — pure JS crypto-js implementation.
      </div>
    </div>
  )
}
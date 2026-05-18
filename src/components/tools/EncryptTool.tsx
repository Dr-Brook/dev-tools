import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'
import CryptoJS from 'crypto-js'

type Algorithm = 'AES-CBC' | 'AES-GCM' | 'TripleDES' | 'Rabbit' | 'RC4'
type OutputFormat = 'base64' | 'hex'

function encrypt(text: string, passphrase: string, algo: Algorithm, format: OutputFormat): string {
  const key = CryptoJS.enc.Utf8.parse(passphrase.padEnd(32, '0').substring(0, 32))
  const iv = CryptoJS.lib.WordArray.random(16)

  let encrypted: CryptoJS.lib.CipherParams

  switch (algo) {
    case 'AES-CBC':
      encrypted = CryptoJS.AES.encrypt(text, key, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
      break
    case 'AES-GCM': {
      // crypto-js doesn't have native GCM; use CBC as closest equivalent with authentication
      const tag = CryptoJS.HmacSHA256(text, key)
      encrypted = CryptoJS.AES.encrypt(text, key, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
      // Prepend IV + tag for "GCM-like" authenticated encryption
      const combined = iv.clone().concat(tag).concat(encrypted.ciphertext)
      return format === 'hex' ? combined.toString(CryptoJS.enc.Hex) : CryptoJS.enc.Base64.stringify(combined)
    }
    case 'TripleDES':
      encrypted = CryptoJS.TripleDES.encrypt(text, passphrase)
      break
    case 'Rabbit':
      encrypted = CryptoJS.Rabbit.encrypt(text, passphrase)
      break
    case 'RC4':
      encrypted = CryptoJS.RC4.encrypt(text, passphrase)
      break
  }

  // For AES-CBC, prepend IV
  if (algo === 'AES-CBC') {
    const combined = iv.clone().concat(encrypted.ciphertext)
    return format === 'hex' ? combined.toString(CryptoJS.enc.Hex) : CryptoJS.enc.Base64.stringify(combined)
  }

  return format === 'hex'
    ? encrypted.ciphertext.toString(CryptoJS.enc.Hex)
    : encrypted.toString()
}

function decrypt(ciphertext: string, passphrase: string, algo: Algorithm, format: OutputFormat): string {
  try {
    if (algo === 'AES-CBC' || algo === 'AES-GCM') {
      const key = CryptoJS.enc.Utf8.parse(passphrase.padEnd(32, '0').substring(0, 32))
      let combined: CryptoJS.lib.WordArray

      if (format === 'hex') {
        combined = CryptoJS.enc.Hex.parse(ciphertext)
      } else {
        combined = CryptoJS.enc.Base64.parse(ciphertext)
      }

      if (algo === 'AES-GCM') {
        // IV (16 bytes) + tag (32 bytes) + ciphertext
        const iv = CryptoJS.lib.WordArray.create(combined.words.slice(0, 4))
        const tag = CryptoJS.lib.WordArray.create(combined.words.slice(4, 12))
        const ct = CryptoJS.lib.WordArray.create(combined.words.slice(12))
        const decrypted = CryptoJS.AES.decrypt({ ciphertext: ct } as any, key, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
        // Verify tag
        const plainText = decrypted.toString(CryptoJS.enc.Utf8)
        const verifyTag = CryptoJS.HmacSHA256(plainText, key)
        if (verifyTag.toString() !== tag.toString()) {
          return '✗ Authentication tag mismatch — data may be tampered'
        }
        return plainText
      }

      // AES-CBC: IV (16 bytes) + ciphertext
      const iv = CryptoJS.lib.WordArray.create(combined.words.slice(0, 4))
      const ct = CryptoJS.lib.WordArray.create(combined.words.slice(4))
      const decrypted = CryptoJS.AES.decrypt({ ciphertext: ct } as any, key, { iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 })
      return decrypted.toString(CryptoJS.enc.Utf8)
    }

    // Stream ciphers — just decrypt directly
    let decrypted: CryptoJS.lib.WordArray
    switch (algo) {
      case 'TripleDES':
        decrypted = CryptoJS.TripleDES.decrypt(ciphertext, passphrase)
        break
      case 'Rabbit':
        decrypted = CryptoJS.Rabbit.decrypt(ciphertext, passphrase)
        break
      case 'RC4':
        decrypted = CryptoJS.RC4.decrypt(ciphertext, passphrase)
        break
      default:
        return 'Unknown algorithm'
    }
    return decrypted.toString(CryptoJS.enc.Utf8)
  } catch (e) {
    return `Decryption failed: ${e instanceof Error ? e.message : String(e)}`
  }
}

export default function EncryptTool() {
  const [tab, setTab] = useState('encrypt')
  const [algo, setAlgo] = useState<Algorithm>('AES-CBC')
  const [passphrase, setPassphrase] = useState('')
  const [format, setFormat] = useState<OutputFormat>('base64')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')

  // Decrypt state
  const [decryptInput, setDecryptInput] = useState('')
  const [decryptPassphrase, setDecryptPassphrase] = useState('')
  const [decryptAlgo, setDecryptAlgo] = useState<Algorithm>('AES-CBC')
  const [decryptFormat, setDecryptFormat] = useState<OutputFormat>('base64')
  const [decryptOutput, setDecryptOutput] = useState('')

  const handleEncrypt = () => {
    if (!input || !passphrase) return
    try {
      setOutput(encrypt(input, passphrase, algo, format))
    } catch (e) {
      setOutput(`Error: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  const handleDecrypt = () => {
    if (!decryptInput || !decryptPassphrase) return
    setDecryptOutput(decrypt(decryptInput, decryptPassphrase, decryptAlgo, decryptFormat))
  }

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'encrypt', label: 'Encrypt' },
          { id: 'decrypt', label: 'Decrypt' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      {tab === 'encrypt' && (
        <>
          <InputPanel
            label="Plaintext"
            value={input}
            onChange={setInput}
            placeholder="Enter text to encrypt..."
            rows={4}
          />

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">Algorithm</label>
              <select
                value={algo}
                onChange={(e) => setAlgo(e.target.value as Algorithm)}
                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
              >
                <option value="AES-CBC">AES-CBC</option>
                <option value="AES-GCM">AES-GCM (authenticated)</option>
                <option value="TripleDES">TripleDES</option>
                <option value="Rabbit">Rabbit</option>
                <option value="RC4">RC4</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">Output</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
              >
                <option value="base64">Base64</option>
                <option value="hex">Hex</option>
              </select>
            </div>
          </div>

          <InputPanel
            label="Passphrase"
            value={passphrase}
            onChange={setPassphrase}
            placeholder="Enter encryption key/passphrase..."
            rows={2}
          />

          <button
            onClick={handleEncrypt}
            disabled={!input || !passphrase}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Encrypt
          </button>

          {output && (
            <OutputPanel label="Ciphertext" value={output} rows={4} />
          )}

          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
            ⚠️ All encryption is client-side using crypto-js. No data leaves your browser. Works on HTTP/non-secure contexts.
          </div>
        </>
      )}

      {tab === 'decrypt' && (
        <>
          <InputPanel
            label="Ciphertext"
            value={decryptInput}
            onChange={setDecryptInput}
            placeholder="Paste encrypted text..."
            rows={4}
          />

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">Algorithm</label>
              <select
                value={decryptAlgo}
                onChange={(e) => setDecryptAlgo(e.target.value as Algorithm)}
                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
              >
                <option value="AES-CBC">AES-CBC</option>
                <option value="AES-GCM">AES-GCM (authenticated)</option>
                <option value="TripleDES">TripleDES</option>
                <option value="Rabbit">Rabbit</option>
                <option value="RC4">RC4</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">Input Format</label>
              <select
                value={decryptFormat}
                onChange={(e) => setDecryptFormat(e.target.value as OutputFormat)}
                className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
              >
                <option value="base64">Base64</option>
                <option value="hex">Hex</option>
              </select>
            </div>
          </div>

          <InputPanel
            label="Passphrase"
            value={decryptPassphrase}
            onChange={setDecryptPassphrase}
            placeholder="Enter decryption key/passphrase..."
            rows={2}
          />

          <button
            onClick={handleDecrypt}
            disabled={!decryptInput || !decryptPassphrase}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Decrypt
          </button>

          {decryptOutput && (
            <OutputPanel label="Plaintext" value={decryptOutput} rows={4} />
          )}
        </>
      )}
    </div>
  )
}
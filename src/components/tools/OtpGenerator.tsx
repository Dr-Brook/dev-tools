import { useState, useEffect, useRef, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'
import CryptoJS from 'crypto-js'

// Base32 decode for TOTP secrets
function base32Decode(str: string): number[] {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const clean = str.toUpperCase().replace(/[^A-Z2-7]/g, '')
  const bytes: number[] = []
  let buffer = 0
  let bitsLeft = 0
  for (const c of clean) {
    const val = alphabet.indexOf(c)
    if (val === -1) continue
    buffer = (buffer << 5) | val
    bitsLeft += 5
    if (bitsLeft >= 8) {
      bitsLeft -= 8
      bytes.push((buffer >> bitsLeft) & 0xff)
    }
  }
  return bytes
}

// Generate HOTP (RFC 4226)
function hotp(secret: string, counter: number, digits: number = 6): string {
  const keyBytes = base32Decode(secret)
  const key = CryptoJS.lib.WordArray.create(new Uint8Array(keyBytes) as any)

  // Counter as 8-byte big-endian
  const counterBytes = new Uint8Array(8)
  const view = new DataView(counterBytes.buffer)
  // For counter > 2^32, need big uint64 — but for TOTP, counter fits in 32 bits
  view.setUint32(4, counter, false) // big-endian, high 4 bytes = 0
  const counterWordArray = CryptoJS.lib.WordArray.create(counterBytes as any)

  const hmac = CryptoJS.HmacSHA1(counterWordArray, key)
  const words = hmac.words
  const hmacBytes = new Uint8Array(20)
  for (let i = 0; i < 5; i++) {
    hmacBytes[i * 4] = (words[i] >> 24) & 0xff
    hmacBytes[i * 4 + 1] = (words[i] >> 16) & 0xff
    hmacBytes[i * 4 + 2] = (words[i] >> 8) & 0xff
    hmacBytes[i * 4 + 3] = words[i] & 0xff
  }

  const offset = hmacBytes[19] & 0x0f
  const binary =
    ((hmacBytes[offset] & 0x7f) << 24) |
    ((hmacBytes[offset + 1] & 0xff) << 16) |
    ((hmacBytes[offset + 2] & 0xff) << 8) |
    (hmacBytes[offset + 3] & 0xff)

  const otp = binary % Math.pow(10, digits)
  return otp.toString().padStart(digits, '0')
}

// Generate TOTP (RFC 6238)
function totp(secret: string, digits: number = 6, period: number = 30): string {
  const counter = Math.floor(Date.now() / 1000 / period)
  return hotp(secret, counter, digits)
}

function getTimeRemaining(period: number = 30): number {
  return period - (Math.floor(Date.now() / 1000) % period)
}

export default function OtpGenerator() {
  const [secret, setSecret] = useState('')
  const [mode, setMode] = useState<'totp' | 'hotp'>('totp')
  const [digits, setDigits] = useState(6)
  const [period, setPeriod] = useState(30)
  const [hotpCounter, setHotpCounter] = useState(0)
  const [code, setCode] = useState('')
  const [timeLeft, setTimeLeft] = useState(30)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [verifyCode, setVerifyCode] = useState('')
  const [verifyResult, setVerifyResult] = useState<{ match: boolean; message: string } | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const generate = useCallback(() => {
    if (!secret) return
    try {
      // Validate base32
      const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '')
      if (clean.length < 2) {
        setCode('Invalid secret')
        return
      }
      if (mode === 'totp') {
        setCode(totp(clean, digits, period))
      } else {
        setCode(hotp(clean, hotpCounter, digits))
      }

      // Generate QR code
      generateQR(clean)
    } catch (e) {
      setCode(`Error: ${e instanceof Error ? e.message : String(e)}`)
    }
  }, [secret, mode, digits, period, hotpCounter])

  const generateQR = async (clean: string) => {
    try {
      const QRCode = (await import('qrcode')).default
      const label = 'DevTools:OTP'
      const otpauthUrl = `otpauth://${mode}/${label}?secret=${clean}&digits=${digits}&period=${period}&issuer=DevTools`
      const url = await QRCode.toDataURL(otpauthUrl, { width: 200, margin: 2, color: { dark: '#e5e7eb', light: '#111827' } })
      setQrDataUrl(url)
    } catch {
      setQrDataUrl('')
    }
  }

  // Auto-regenerate TOTP codes
  useEffect(() => {
    if (mode === 'totp' && secret) {
      generate()
      setTimeLeft(getTimeRemaining(period))
      timerRef.current = setInterval(() => {
        const remaining = getTimeRemaining(period)
        setTimeLeft(remaining)
        if (remaining === period) {
          generate()
        }
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [mode, secret, digits, period, generate])

  const handleVerify = () => {
    if (!secret || !verifyCode) return
    const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '')
    try {
      const currentTotp = totp(clean, digits, period)
      const match = verifyCode === currentTotp
      setVerifyResult({
        match,
        message: match ? '✓ Code is valid!' : '✗ Code does NOT match',
      })
    } catch (e) {
      setVerifyResult({ match: false, message: `Error: ${e instanceof Error ? e.message : String(e)}` })
    }
  }

  const generateRandomSecret = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    const arr = new Uint32Array(16)
    crypto.getRandomValues(arr)
    const secret = Array.from(arr, (v) => chars[v % chars.length]).join('')
    setSecret(secret)
  }

  const progressPercent = mode === 'totp' ? ((period - timeLeft) / period) * 100 : 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Secret Key (Base32)</label>
          <input
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value.toUpperCase())}
            placeholder="Enter Base32 secret..."
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200 font-mono"
          />
        </div>
        <button
          onClick={generateRandomSecret}
          className="rounded-lg border border-teal-400/50 px-3 py-2 text-sm text-teal-400 hover:bg-teal-400/10"
        >
          Random
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Mode</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'totp' | 'hotp')}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value="totp">TOTP (Time-based)</option>
            <option value="hotp">HOTP (Counter-based)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Digits</label>
          <select
            value={digits}
            onChange={(e) => setDigits(Number(e.target.value))}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value={6}>6 digits</option>
            <option value={8}>8 digits</option>
          </select>
        </div>

        {mode === 'totp' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Period (sec)</label>
            <select
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
            >
              <option value={30}>30</option>
              <option value={60}>60</option>
            </select>
          </div>
        )}

        {mode === 'hotp' && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-300">Counter</label>
            <input
              type="number"
              min={0}
              value={hotpCounter}
              onChange={(e) => setHotpCounter(Number(e.target.value))}
              className="w-20 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
            />
          </div>
        )}

        {mode === 'hotp' && (
          <button
            onClick={generate}
            disabled={!secret}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Generate
          </button>
        )}
      </div>

      {code && code !== 'Invalid secret' && (
        <div className="flex flex-col gap-3">
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{mode.toUpperCase()} Code</span>
              <CopyButton text={code} />
            </div>
            <div className="mt-2 text-center text-3xl font-mono font-bold tracking-[0.3em] text-teal-400">
              {code.substring(0, code.length / 2)} {code.substring(code.length / 2)}
            </div>
            {mode === 'totp' && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Time remaining</span>
                  <span>{timeLeft}s</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-gray-700">
                  <div
                    className="h-1.5 rounded-full bg-teal-400 transition-all duration-1000 ease-linear"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {qrDataUrl && (
            <div className="flex flex-col items-center gap-2">
              <img src={qrDataUrl} alt="OTP QR Code" className="rounded-lg border border-gray-700" />
              <span className="text-xs text-gray-500">Scan with authenticator app</span>
            </div>
          )}
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-2 text-sm font-medium text-gray-300">Verify Code</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder="Enter code to verify..."
            className="flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-200 font-mono"
            maxLength={8}
          />
          <button
            onClick={handleVerify}
            disabled={!secret || !verifyCode}
            className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 disabled:opacity-50"
          >
            Verify
          </button>
        </div>
        {verifyResult && (
          <div className={`mt-2 text-sm ${verifyResult.match ? 'text-green-400' : 'text-red-400'}`}>
            {verifyResult.message}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        ⚠️ TOTP codes auto-refresh. All generation is client-side using crypto-js HMAC-SHA1. Works on HTTP.
      </div>
    </div>
  )
}
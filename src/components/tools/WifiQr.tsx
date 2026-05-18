import { useState, useRef, useEffect } from 'react'
import QRCode from 'qrcode'
import CopyButton from '../shared/CopyButton'

type Encryption = 'WPA' | 'WEP' | 'nopass'

export default function WifiQr() {
  const [ssid, setSsid] = useState('')
  const [password, setPassword] = useState('')
  const [encryption, setEncryption] = useState<Encryption>('WPA')
  const [hidden, setHidden] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [svgData, setSvgData] = useState('')
  const [svgMode, setSvgMode] = useState(false)

  const wifiString = `WIFI:T:${encryption};S:${ssid};P:${encryption === 'nopass' ? '' : password};H:${hidden ? 'true' : 'false'};;`

  useEffect(() => {
    if (!ssid) return
    if (svgMode) {
      QRCode.toString(wifiString, {
        errorCorrectionLevel: 'M',
        width: 256,
        margin: 2,
        type: 'svg',
      }).then(setSvgData).catch(() => setSvgData(''))
    } else {
      const canvas = canvasRef.current
      if (!canvas) return
      QRCode.toCanvas(canvas, wifiString, {
        errorCorrectionLevel: 'M',
        width: 256,
        margin: 2,
      }).catch(() => {})
    }
  }, [wifiString, svgMode])

  const downloadPng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `wifi-${ssid || 'qr'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const downloadSvg = () => {
    if (!svgData) return
    const blob = new Blob([svgData], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `wifi-${ssid || 'qr'}.svg`
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Network Name (SSID) *</label>
        <input
          type="text"
          value={ssid}
          onChange={(e) => setSsid(e.target.value)}
          placeholder="MyWiFiNetwork"
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Encryption</label>
        <div className="flex gap-2">
          {(['WPA', 'WEP', 'nopass'] as Encryption[]).map((enc) => (
            <button
              key={enc}
              onClick={() => setEncryption(enc)}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium ${
                encryption === enc ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {enc === 'nopass' ? 'None' : enc}
            </button>
          ))}
        </div>
      </div>

      {encryption !== 'nopass' && (
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Password</label>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="WiFi password"
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
      )}

      <label className="flex cursor-pointer items-center gap-2">
        <button
          role="switch"
          aria-checked={hidden}
          onClick={() => setHidden(!hidden)}
          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
            hidden ? 'bg-teal-400' : 'bg-gray-700'
          }`}
        >
          <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${hidden ? 'translate-x-4' : 'translate-x-0'}`} />
        </button>
        <span className="text-sm text-gray-300">Hidden Network</span>
      </label>

      {ssid && (
        <>
          <div className="flex flex-col items-center gap-3">
            {svgMode ? (
              <div className="rounded-lg border border-gray-700 bg-white p-4" dangerouslySetInnerHTML={{ __html: svgData }} />
            ) : (
              <canvas ref={canvasRef} className="rounded-lg border border-gray-700" />
            )}
            <div className="flex gap-2">
              <button
                onClick={() => setSvgMode(!svgMode)}
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700"
              >
                Switch to {svgMode ? 'PNG' : 'SVG'}
              </button>
              {svgMode ? (
                <button onClick={downloadSvg} className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300">
                  Download SVG
                </button>
              ) : (
                <button onClick={downloadPng} className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300">
                  Download PNG
                </button>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-300">WiFi String</span>
              <CopyButton text={wifiString} />
            </div>
            <div className="text-xs text-gray-400 font-mono break-all">{wifiString}</div>
          </div>
        </>
      )}
    </div>
  )
}
import { useState, useRef, useEffect } from 'react'
import QRCode from 'qrcode'

type ErrorCorrection = 'L' | 'M' | 'Q' | 'H'

export default function QrCode() {
  const [text, setText] = useState('https://example.com')
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [size, setSize] = useState(256)
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>('M')
  const [svgMode, setSvgMode] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [svgData, setSvgData] = useState('')

  useEffect(() => {
    if (!text) return
    if (svgMode) {
      QRCode.toString(text, {
        errorCorrectionLevel: ecLevel,
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
        type: 'svg',
      }).then(setSvgData).catch(() => setSvgData(''))
    } else {
      const canvas = canvasRef.current
      if (!canvas) return
      QRCode.toCanvas(canvas, text, {
        errorCorrectionLevel: ecLevel,
        width: size,
        margin: 2,
        color: { dark: fgColor, light: bgColor },
      }).catch(() => {})
    }
  }, [text, fgColor, bgColor, size, ecLevel, svgMode])

  const downloadPng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'qrcode.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const downloadSvg = () => {
    if (!svgData) return
    const blob = new Blob([svgData], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = 'qrcode.svg'
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Text / URL</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text or URL..."
          rows={3}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Foreground</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-10 w-10 cursor-pointer rounded border border-gray-700"
            />
            <input
              type="text"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="flex-1 rounded-lg border border-gray-700 bg-gray-900 p-2 text-sm text-gray-100 font-mono"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Background</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-10 w-10 cursor-pointer rounded border border-gray-700"
            />
            <input
              type="text"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="flex-1 rounded-lg border border-gray-700 bg-gray-900 p-2 text-sm text-gray-100 font-mono"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Size (px)</label>
          <input
            type="number"
            value={size}
            onChange={(e) => setSize(Math.max(64, Math.min(1024, parseInt(e.target.value) || 256)))}
            min={64}
            max={1024}
            className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-sm text-gray-100"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Error Correction</label>
          <div className="flex gap-1">
            {(['L', 'M', 'Q', 'H'] as ErrorCorrection[]).map((level) => (
              <button
                key={level}
                onClick={() => setEcLevel(level)}
                className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-medium ${
                  ecLevel === level ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {text && (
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
      )}
    </div>
  )
}
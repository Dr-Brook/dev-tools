import { useState, useRef, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function extractPalette(imageData: ImageData, numColors: number): [number, number, number][] {
  const data = imageData.data
  const colorMap = new Map<string, { count: number; r: number; g: number; b: number }>()

  // Sample every 4th pixel for performance
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
    if (a < 128) continue // skip transparent
    // Quantize to reduce colors
    const qr = Math.round(r / 16) * 16
    const qg = Math.round(g / 16) * 16
    const qb = Math.round(b / 16) * 16
    const key = `${qr},${qg},${qb}`
    const existing = colorMap.get(key)
    if (existing) {
      existing.count++
    } else {
      colorMap.set(key, { count: 1, r: qr, g: qg, b: qb })
    }
  }

  // Sort by frequency and return top N
  const sorted = [...colorMap.values()].sort((a, b) => b.count - a.count)
  return sorted.slice(0, numColors).map(c => [c.r, c.g, c.b])
}

export default function ColorFromImage() {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [pickedColor, setPickedColor] = useState<[number, number, number] | null>(null)
  const [palette, setPalette] = useState<[number, number, number][]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setImageSrc(reader.result as string)
      setPickedColor(null)
      setPalette([])
    }
    reader.readAsDataURL(file)
  }, [])

  const handleImageLoad = useCallback(() => {
    const canvas = canvasRef.current
    const img = canvas?.previousElementSibling as HTMLImageElement
    if (!canvas || !img) return
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(img, 0, 0)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    setPalette(extractPalette(imageData, 8))
  }, [])

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = Math.floor((e.clientX - rect.left) * scaleX)
    const y = Math.floor((e.clientY - rect.top) * scaleY)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const pixel = ctx.getImageData(x, y, 1, 1).data
    setPickedColor([pixel[0], pixel[1], pixel[2]])
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Upload Image
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />
        {imageSrc && (
          <button
            onClick={() => { setImageSrc(null); setPickedColor(null); setPalette([]) }}
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700"
          >
            Clear
          </button>
        )}
      </div>

      {imageSrc && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt="Uploaded"
            onLoad={handleImageLoad}
            className="hidden"
          />
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="max-h-80 w-full cursor-crosshair rounded-lg border border-gray-700 object-contain"
            style={{ imageRendering: 'auto' }}
          />
          <p className="mt-1 text-xs text-gray-500">Click on the image to pick a color</p>
        </div>
      )}

      {pickedColor && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-lg border border-gray-600"
              style={{ backgroundColor: rgbToHex(...pickedColor) }}
            />
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">HEX</span>
                <span className="text-sm text-gray-200 font-mono">{rgbToHex(...pickedColor).toUpperCase()}</span>
                <CopyButton text={rgbToHex(...pickedColor)} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">RGB</span>
                <span className="text-sm text-gray-200 font-mono">rgb({pickedColor.join(', ')})</span>
                <CopyButton text={`rgb(${pickedColor.join(', ')})`} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">HSL</span>
                <span className="text-sm text-gray-200 font-mono">
                  hsl({rgbToHsl(...pickedColor).join(', ')})
                </span>
                <CopyButton text={`hsl(${rgbToHsl(...pickedColor).join(', ')})`} />
              </div>
            </div>
          </div>
        </div>
      )}

      {palette.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">Extracted Palette</h3>
          <div className="flex gap-2 flex-wrap">
            {palette.map((color, i) => {
              const hex = rgbToHex(...color)
              return (
                <button
                  key={i}
                  onClick={() => setPickedColor(color)}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className="h-12 w-12 rounded-lg border border-gray-600"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="text-xs text-gray-400 font-mono">{hex}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
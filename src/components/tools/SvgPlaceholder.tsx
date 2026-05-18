import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

export default function SvgPlaceholder() {
  const [width, setWidth] = useState(300)
  const [height, setHeight] = useState(200)
  const [text, setText] = useState(`${width}×${height}`)
  const [bgColor, setBgColor] = useState('#cccccc')
  const [textColor, setTextColor] = useState('#333333')
  const [fontSize, setFontSize] = useState(16)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui, sans-serif" font-size="${fontSize}" fill="${textColor}">${text}</text>
</svg>`

  const dataUri = `data:image/svg+xml,${encodeURIComponent(svg)}`

  const downloadSvg = () => {
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.download = `placeholder-${width}x${height}.svg`
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Width (px)</label>
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(Math.max(1, parseInt(e.target.value) || 300))}
            min={1}
            max={4096}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Height (px)</label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(Math.max(1, parseInt(e.target.value) || 200))}
            min={1}
            max={4096}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100"
          />
        </div>
        <div className="col-span-2 flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Text</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`${width}×${height}`}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Background</label>
          <div className="flex items-center gap-2">
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 w-10 cursor-pointer rounded border border-gray-700" />
            <input type="text" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1 rounded-lg border border-gray-700 bg-gray-900 p-2 text-sm text-gray-100 font-mono" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Text Color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-10 w-10 cursor-pointer rounded border border-gray-700" />
            <input type="text" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="flex-1 rounded-lg border border-gray-700 bg-gray-900 p-2 text-sm text-gray-100 font-mono" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-gray-300">Font Size</label>
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(Math.max(8, parseInt(e.target.value) || 16))}
            min={8}
            max={200}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100"
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="overflow-auto rounded-lg border border-gray-700 bg-white p-2" style={{ maxWidth: '100%' }}>
          <img src={dataUri} alt="Placeholder" style={{ maxWidth: '100%', maxHeight: '300px' }} />
        </div>
        <button onClick={downloadSvg} className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300">
          Download SVG
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">SVG Code</label>
          <CopyButton text={svg} />
        </div>
        <textarea
          value={svg}
          readOnly
          rows={6}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-100 font-mono"
        />
      </div>
    </div>
  )
}
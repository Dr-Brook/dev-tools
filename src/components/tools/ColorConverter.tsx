import { useState, useMemo } from 'react'
import { parseColor, nearestTailwindColor } from '../../lib/color'
import CopyButton from '../shared/CopyButton'

export default function ColorConverter() {
  const [input, setInput] = useState('#2dd4bf')

  const parsed = useMemo(() => parseColor(input), [input])
  const nearest = useMemo(() => {
    if (!parsed) return null
    return nearestTailwindColor(parsed.hex)
  }, [parsed])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Color Input</label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={parsed?.hex ?? '#000000'}
            onChange={(e) => setInput(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-gray-700 bg-transparent"
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="#2dd4bf, rgb(45, 212, 191), hsl(170, 70%, 50%)"
            className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
      </div>

      {parsed ? (
        <>
          {/* Preview swatch */}
          <div
            className="h-24 rounded-lg border border-gray-700"
            style={{ backgroundColor: parsed.hex }}
          />

          {/* Conversions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">HEX</span>
                <CopyButton text={parsed.hex} />
              </div>
              <div className="mt-1 font-mono text-sm text-gray-200">{parsed.hex}</div>
            </div>

            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">RGB</span>
                <CopyButton text={`rgb(${parsed.rgb.r}, ${parsed.rgb.g}, ${parsed.rgb.b})`} />
              </div>
              <div className="mt-1 font-mono text-sm text-gray-200">
                rgb({parsed.rgb.r}, {parsed.rgb.g}, {parsed.rgb.b})
              </div>
            </div>

            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">HSL</span>
                <CopyButton text={`hsl(${parsed.hsl.h}, ${parsed.hsl.s}%, ${parsed.hsl.l}%)`} />
              </div>
              <div className="mt-1 font-mono text-sm text-gray-200">
                hsl({parsed.hsl.h}, {parsed.hsl.s}%, {parsed.hsl.l}%)
              </div>
            </div>
          </div>

          {/* Nearest Tailwind */}
          {nearest && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Nearest Tailwind Color</span>
                <CopyButton text={nearest.name} />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div
                  className="h-6 w-6 rounded border border-gray-600"
                  style={{ backgroundColor: nearest.hex }}
                />
                <span className="font-mono text-sm text-gray-200">{nearest.name}</span>
                <span className="font-mono text-xs text-gray-500">{nearest.hex}</span>
              </div>
            </div>
          )}
        </>
      ) : (
        input && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            Invalid color format. Use HEX (#2dd4bf), RGB (rgb(45, 212, 191)), or HSL (hsl(170, 70%, 50%)).
          </div>
        )
      )}
    </div>
  )
}
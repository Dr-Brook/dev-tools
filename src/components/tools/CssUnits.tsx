import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

type Unit = 'px' | 'rem' | 'em' | 'vw' | 'vh' | 'pt' | 'cm' | 'mm' | 'in' | '%'

const UNITS: { key: Unit; label: string }[] = [
  { key: 'px', label: 'Pixels (px)' },
  { key: 'rem', label: 'Root em (rem)' },
  { key: 'em', label: 'Em (em)' },
  { key: 'vw', label: 'Viewport width (vw)' },
  { key: 'vh', label: 'Viewport height (vh)' },
  { key: 'pt', label: 'Points (pt)' },
  { key: 'cm', label: 'Centimeters (cm)' },
  { key: 'mm', label: 'Millimeters (mm)' },
  { key: 'in', label: 'Inches (in)' },
  { key: '%', label: 'Percent (%)' },
]

// Reference values
const REF_TABLE = [
  { category: 'Font sizes', items: [
    { label: 'Tiny', px: 10 }, { label: 'Small', px: 12 }, { label: 'Body', px: 16 },
    { label: 'Large', px: 18 }, { label: 'H4', px: 20 }, { label: 'H3', px: 24 },
    { label: 'H2', px: 28 }, { label: 'H1', px: 32 }, { label: 'Display', px: 48 },
  ]},
  { category: 'Spacing', items: [
    { label: 'xs', px: 4 }, { label: 'sm', px: 8 }, { label: 'md', px: 12 },
    { label: 'lg', px: 16 }, { label: 'xl', px: 24 }, { label: '2xl', px: 32 },
    { label: '3xl', px: 48 }, { label: '4xl', px: 64 },
  ]},
]

export default function CssUnits() {
  const [value, setValue] = useState('16')
  const [fromUnit, setFromUnit] = useState<Unit>('px')
  const [baseFontSize, setBaseFontSize] = useState('16')
  const [viewportWidth, setViewportWidth] = useState('1440')
  const [viewportHeight, setViewportHeight] = useState('900')
  const [containerWidth, setContainerWidth] = useState('1200')

  const numValue = parseFloat(value) || 0
  const base = parseFloat(baseFontSize) || 16
  const vw = parseFloat(viewportWidth) || 1440
  const vh = parseFloat(viewportHeight) || 900

  // Convert everything to px first
  const toPx = useMemo(() => {
    switch (fromUnit) {
      case 'px': return numValue
      case 'rem': return numValue * base
      case 'em': return numValue * base // simplified: 1em = base
      case 'vw': return (numValue / 100) * vw
      case 'vh': return (numValue / 100) * vh
      case 'pt': return numValue * (96 / 72)
      case 'cm': return numValue * (96 / 2.54)
      case 'mm': return numValue * (96 / 25.4)
      case 'in': return numValue * 96
      case '%': return (numValue / 100) * parseFloat(containerWidth)
      default: return numValue
    }
  }, [fromUnit, numValue, base, vw, vh, containerWidth])

  const conversions = useMemo(() => {
    const px = toPx
    return {
      px: px,
      rem: px / base,
      em: px / base,
      vw: (px / vw) * 100,
      vh: (px / vh) * 100,
      pt: px * (72 / 96),
      cm: px * (2.54 / 96),
      mm: px * (25.4 / 96),
      'in': px / 96,
      '%': (px / parseFloat(containerWidth)) * 100,
    }
  }, [toPx, base, vw, vh, containerWidth])

  const format = (n: number) => {
    if (Number.isNaN(n) || !Number.isFinite(n)) return '—'
    if (Math.abs(n) < 0.001) return '0'
    if (Math.abs(n) >= 1000) return n.toFixed(2)
    // Show appropriate decimal places
    if (Math.abs(n) >= 1) return n.toFixed(4).replace(/\.?0+$/, '')
    return n.toFixed(6).replace(/\.?0+$/, '')
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">CSS Units Converter</h2>
        <p className="text-sm text-gray-400">Convert between CSS units with configurable base font size and viewport</p>
      </div>

      {/* Input */}
      <div className="flex gap-2 items-end flex-wrap">
        <div className="flex-1 min-w-32">
          <label className="text-sm font-medium text-gray-300 block mb-1">Value</label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="w-48">
          <label className="text-sm font-medium text-gray-300 block mb-1">From Unit</label>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as Unit)}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100"
          >
            {UNITS.map(u => <option key={u.key} value={u.key}>{u.label}</option>)}
          </select>
        </div>
      </div>

      {/* Configuration */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="text-sm font-semibold text-teal-400 mb-2">⚙️ Configuration</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-gray-400 block mb-1">Base font size (px)</label>
            <input
              type="number"
              value={baseFontSize}
              onChange={(e) => setBaseFontSize(e.target.value)}
              className="w-full rounded border border-gray-700 bg-gray-800 px-2 py-1 text-sm text-gray-100"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Viewport width (px)</label>
            <input
              type="number"
              value={viewportWidth}
              onChange={(e) => setViewportWidth(e.target.value)}
              className="w-full rounded border border-gray-700 bg-gray-800 px-2 py-1 text-sm text-gray-100"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Viewport height (px)</label>
            <input
              type="number"
              value={viewportHeight}
              onChange={(e) => setViewportHeight(e.target.value)}
              className="w-full rounded border border-gray-700 bg-gray-800 px-2 py-1 text-sm text-gray-100"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Container width (px)</label>
            <input
              type="number"
              value={containerWidth}
              onChange={(e) => setContainerWidth(e.target.value)}
              className="w-full rounded border border-gray-700 bg-gray-800 px-2 py-1 text-sm text-gray-100"
            />
          </div>
        </div>
      </div>

      {/* Conversions */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="text-sm font-semibold text-teal-400 mb-3">📊 Conversions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {(Object.entries(conversions) as [Unit, number][]).map(([unit, val]) => (
            <div
              key={unit}
              className={`rounded-lg border p-3 text-center ${unit === fromUnit ? 'border-teal-400 bg-teal-400/10' : 'border-gray-700 bg-gray-800'}`}
            >
              <div className="text-lg font-mono font-semibold text-gray-100">{format(val)}</div>
              <div className="text-xs text-gray-400">{unit}</div>
              <CopyButton text={`${format(val)}${unit}`} />
            </div>
          ))}
        </div>
      </div>

      {/* CSS snippet */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-teal-400">📝 CSS Snippet</h3>
          <CopyButton text={`font-size: ${format(conversions[fromUnit])}${fromUnit};\n/* ${format(conversions.rem)}rem | ${format(conversions.px)}px | ${format(conversions.pt)}pt */`} />
        </div>
        <pre className="text-sm text-gray-300 font-mono bg-gray-800 rounded p-3">
{`font-size: ${format(conversions[fromUnit])}${fromUnit};
/* Equivalent: ${format(conversions.rem)}rem | ${format(conversions.px)}px | ${format(conversions.pt)}pt */`}
        </pre>
      </div>

      {/* Reference table */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="text-sm font-semibold text-teal-400 mb-3">📋 Common Reference</h3>
        <div className="space-y-3">
          {REF_TABLE.map(group => (
            <div key={group.category}>
              <h4 className="text-xs text-gray-400 mb-1">{group.category}</h4>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {group.items.map(item => (
                  <div key={item.label} className="rounded bg-gray-800 px-2 py-1 text-center">
                    <div className="text-xs text-gray-400">{item.label}</div>
                    <div className="text-sm font-mono text-gray-200">{item.px}px / {(item.px / base).toFixed(3).replace(/\.?0+$/, '')}rem</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

type TempUnit = 'celsius' | 'fahrenheit' | 'kelvin' | 'rankine' | 'delisle' | 'newton' | 'reaumur' | 'romer'

const UNITS: { id: TempUnit; label: string; symbol: string }[] = [
  { id: 'celsius', label: 'Celsius', symbol: '°C' },
  { id: 'fahrenheit', label: 'Fahrenheit', symbol: '°F' },
  { id: 'kelvin', label: 'Kelvin', symbol: 'K' },
  { id: 'rankine', label: 'Rankine', symbol: '°R' },
  { id: 'delisle', label: 'Delisle', symbol: '°De' },
  { id: 'newton', label: 'Newton', symbol: '°N' },
  { id: 'reaumur', label: 'Réaumur', symbol: '°Ré' },
  { id: 'romer', label: 'Rømer', symbol: '°Rø' },
]

// All conversions go through Celsius as the hub
function toCelsius(value: number, from: TempUnit): number {
  switch (from) {
    case 'celsius': return value
    case 'fahrenheit': return (value - 32) * 5 / 9
    case 'kelvin': return value - 273.15
    case 'rankine': return (value - 491.67) * 5 / 9
    case 'delisle': return 100 - value * 2 / 3
    case 'newton': return value * 100 / 33
    case 'reaumur': return value * 5 / 4
    case 'romer': return (value - 7.5) * 40 / 21
  }
}

function fromCelsius(c: number, to: TempUnit): number {
  switch (to) {
    case 'celsius': return c
    case 'fahrenheit': return c * 9 / 5 + 32
    case 'kelvin': return c + 273.15
    case 'rankine': return (c + 273.15) * 9 / 5
    case 'delisle': return (100 - c) * 3 / 2
    case 'newton': return c * 33 / 100
    case 'reaumur': return c * 4 / 5
    case 'romer': return c * 21 / 40 + 7.5
  }
}

function getFormula(from: TempUnit, to: TempUnit): string {
  if (from === to) return 'same unit'
  const formulas: Record<string, string> = {
    'celsius-fahrenheit': '°F = °C × 9/5 + 32',
    'celsius-kelvin': 'K = °C + 273.15',
    'celsius-rankine': '°R = (°C + 273.15) × 9/5',
    'celsius-delisle': '°De = (100 - °C) × 3/2',
    'celsius-newton': '°N = °C × 33/100',
    'celsius-reaumur': '°Ré = °C × 4/5',
    'celsius-romer': '°Rø = °C × 21/40 + 7.5',
    'fahrenheit-celsius': '°C = (°F - 32) × 5/9',
    'fahrenheit-kelvin': 'K = (°F - 32) × 5/9 + 273.15',
    'kelvin-celsius': '°C = K - 273.15',
    'kelvin-fahrenheit': '°F = (K - 273.15) × 9/5 + 32',
  }
  return formulas[`${from}-${to}`] || formulas[`${to}-${from}`] || `via Celsius: ${from} → °C → ${to}`
}

export default function TemperatureConverter() {
  const [inputValue, setInputValue] = useState('')
  const [inputUnit, setInputUnit] = useState<TempUnit>('celsius')

  const parsed = parseFloat(inputValue)
  const conversions = !isNaN(parsed) ? UNITS.map(u => ({
    ...u,
    value: fromCelsius(toCelsius(parsed, inputUnit), u.id),
    formula: inputUnit !== u.id ? getFormula(inputUnit, u.id) : '',
  })) : []

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Temperature Converter</h2>
        <p className="text-sm text-gray-400">Convert between 8 temperature scales</p>
      </div>

      <div className="flex gap-3">
        <InputPanel
          label="Value"
          value={inputValue}
          onChange={setInputValue}
          placeholder="0"
          rows={1}
          className="flex-1"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Unit</label>
          <select
            value={inputUnit}
            onChange={(e) => setInputUnit(e.target.value as TempUnit)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          >
            {UNITS.map(u => (
              <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>
            ))}
          </select>
        </div>
      </div>

      {conversions.length > 0 && (
        <div className="space-y-2">
          {conversions.map(c => (
            <div key={c.id} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-gray-400">{c.label}</span>
                  <div className="text-xl font-mono text-teal-400">
                    {c.value.toFixed(4).replace(/\.?0+$/, '')}{c.symbol}
                  </div>
                </div>
                <CopyButton text={`${c.value.toFixed(4).replace(/\.?0+$/, '')}${c.symbol}`} />
              </div>
              {c.formula && <p className="text-xs text-gray-500 mt-1">{c.formula}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
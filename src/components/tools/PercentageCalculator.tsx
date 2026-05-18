import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import TabSwitcher from '../shared/TabSwitcher'

const TABS = [
  { id: 'percentOf', label: 'X% of Y' },
  { id: 'isWhatPercent', label: 'X is ?% of Y' },
  { id: 'percentChange', label: '% Change' },
]

export default function PercentageCalculator() {
  const [activeTab, setActiveTab] = useState('percentOf')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [result, setResult] = useState('')

  const calculate = () => {
    const x = parseFloat(a)
    const y = parseFloat(b)
    if (isNaN(x) || isNaN(y)) { setResult('Enter valid numbers'); return }

    switch (activeTab) {
      case 'percentOf':
        setResult(`${x}% of ${y} = ${(x / 100 * y).toFixed(4).replace(/\.?0+$/, '')}`)
        break
      case 'isWhatPercent':
        if (y === 0) { setResult('Cannot divide by zero'); return }
        setResult(`${x} is ${((x / y) * 100).toFixed(4).replace(/\.?0+$/, '')}% of ${y}`)
        break
      case 'percentChange': {
        if (x === 0) { setResult('Cannot calculate change from zero'); return }
        const change = ((y - x) / Math.abs(x)) * 100
        const sign = change >= 0 ? '+' : ''
        setResult(`${sign}${change.toFixed(4).replace(/\.?0+$/, '')}% change from ${x} to ${y}`)
        break
      }
    }
  }

  const labels = {
    percentOf: { a: 'Percentage', b: 'Of Number' },
    isWhatPercent: { a: 'Value', b: 'Total' },
    percentChange: { a: 'From (original)', b: 'To (new)' },
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Percentage Calculator</h2>
        <p className="text-sm text-gray-400">Three modes for percentage calculations</p>
      </div>

      <TabSwitcher tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="grid grid-cols-2 gap-3">
        <InputPanel
          label={labels[activeTab as keyof typeof labels].a}
          value={a}
          onChange={setA}
          placeholder="0"
          rows={1}
        />
        <InputPanel
          label={labels[activeTab as keyof typeof labels].b}
          value={b}
          onChange={setB}
          placeholder="0"
          rows={1}
        />
      </div>

      <button
        onClick={calculate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Calculate
      </button>

      {result && (
        <OutputPanel label="Result" value={result} />
      )}
    </div>
  )
}
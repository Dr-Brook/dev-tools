import { useState, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'

type PortRange = 'registered' | 'dynamic'

function generatePort(min: number, max: number): number {
  const array = new Uint32Array(1)
  crypto.getRandomValues(array)
  return min + (array[0] % (max - min + 1))
}

export default function RandomPort() {
  const [range, setRange] = useState<PortRange>('registered')
  const [count, setCount] = useState(5)
  const [ports, setPorts] = useState<number[]>([])
  const [copied, setCopied] = useState(false)

  const rangeConfig = {
    registered: { min: 1024, max: 49151, label: 'Registered (1024-49151)' },
    dynamic: { min: 49152, max: 65535, label: 'Dynamic (49152-65535)' },
  }

  const generate = useCallback(() => {
    const cfg = rangeConfig[range]
    const result: number[] = []
    for (let i = 0; i < count; i++) {
      result.push(generatePort(cfg.min, cfg.max))
    }
    setPorts(result)
    setCopied(false)
  }, [range, count])

  const copyAll = () => {
    navigator.clipboard.writeText(ports.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Random Port Generator</h2>
        <p className="text-sm text-gray-400">Generate random port numbers outside the privileged range</p>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <label className="text-sm font-medium text-gray-300 mb-1.5 block">Port Range</label>
          <div className="flex gap-2">
            {(['registered', 'dynamic'] as PortRange[]).map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  range === r ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {rangeConfig[r].label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-300 mb-1.5 block">Count: {count}</label>
          <input
            type="range"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value))}
            className="w-full accent-teal-400"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>1</span>
            <span>50</span>
          </div>
        </div>
      </div>

      <button
        onClick={generate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Generate
      </button>

      {ports.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-300">Generated Ports</span>
            <button
              onClick={copyAll}
              className="rounded-lg px-3 py-1.5 text-xs font-medium bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 transition-colors"
            >
              {copied ? '✓ Copied!' : 'Copy All'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {ports.map((port, i) => (
              <div key={i} className="flex items-center gap-1.5 rounded-lg bg-gray-800 px-3 py-2">
                <code className="text-lg font-mono text-teal-400">{port}</code>
                <CopyButton text={String(port)} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'
import TabSwitcher from '../shared/TabSwitcher'
import bcrypt from 'bcryptjs'

export default function BcryptTool() {
  const [tab, setTab] = useState('hash')
  const [input, setInput] = useState('')
  const [cost, setCost] = useState(12)
  const [hashResult, setHashResult] = useState('')
  const [loading, setLoading] = useState(false)

  // Compare state
  const [compareInput, setCompareInput] = useState('')
  const [compareHash, setCompareHash] = useState('')
  const [compareResult, setCompareResult] = useState<{ match: boolean; message: string } | null>(null)

  const generateHash = () => {
    if (!input) return
    setLoading(true)
    try {
      const salt = bcrypt.genSaltSync(cost)
      const hash = bcrypt.hashSync(input, salt)
      setHashResult(hash)
    } catch (e) {
      setHashResult(`Error: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setLoading(false)
    }
  }

  const verifyHash = () => {
    if (!compareInput || !compareHash) return
    try {
      const match = bcrypt.compareSync(compareInput, compareHash)
      setCompareResult({
        match,
        message: match ? '✓ Password matches the hash' : '✗ Password does NOT match the hash',
      })
    } catch (e) {
      setCompareResult({
        match: false,
        message: `Error: Invalid hash format — ${e instanceof Error ? e.message : String(e)}`,
      })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <TabSwitcher
        tabs={[
          { id: 'hash', label: 'Hash' },
          { id: 'compare', label: 'Verify' },
        ]}
        activeTab={tab}
        onTabChange={setTab}
      />

      {tab === 'hash' && (
        <>
          <InputPanel
            label="Password"
            value={input}
            onChange={setInput}
            placeholder="Enter password to hash..."
            rows={3}
          />

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-300">
                Cost Factor: {cost}
              </label>
              <input
                type="range"
                min={4}
                max={31}
                value={cost}
                onChange={(e) => setCost(Number(e.target.value))}
                className="w-48 accent-teal-400"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>4 (fast)</span>
                <span>31 (slow)</span>
              </div>
            </div>

            <button
              onClick={generateHash}
              disabled={loading || !input}
              className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Hashing...' : 'Hash Password'}
            </button>
          </div>

          {hashResult && (
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300">Bcrypt Hash</span>
                <CopyButton text={hashResult} />
              </div>
              <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-200 break-all font-mono">
                {hashResult}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Cost: {cost} · Pure JS bcrypt · Works on HTTP
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'compare' && (
        <>
          <InputPanel
            label="Password"
            value={compareInput}
            onChange={setCompareInput}
            placeholder="Enter password to verify..."
            rows={3}
          />
          <InputPanel
            label="Bcrypt Hash"
            value={compareHash}
            onChange={setCompareHash}
            placeholder="$2a$12$..."
            rows={3}
          />
          <button
            onClick={verifyHash}
            disabled={!compareInput || !compareHash}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Verify
          </button>

          {compareResult && (
            <div
              className={`rounded-lg border p-3 text-sm ${
                compareResult.match
                  ? 'border-green-500/30 bg-green-500/10 text-green-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              {compareResult.message}
            </div>
          )}
        </>
      )}
    </div>
  )
}
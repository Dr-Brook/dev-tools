import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

type PermGroup = 'owner' | 'group' | 'others'
type PermBit = 'read' | 'write' | 'execute'

const PERM_BITS: PermBit[] = ['read', 'write', 'execute']
const PERM_VALUES: Record<PermBit, number> = { read: 4, write: 2, execute: 1 }
const PERM_SYMBOLS: Record<PermBit, string> = { read: 'r', write: 'w', execute: 'x' }
const GROUPS: PermGroup[] = ['owner', 'group', 'others']
const GROUP_LABELS: Record<PermGroup, string> = { owner: 'Owner', group: 'Group', others: 'Others' }

const PRESETS = [
  { name: 'Private (600)', octal: '600' },
  { name: 'Readable (644)', octal: '644' },
  { name: 'Executable (755)', octal: '755' },
  { name: 'Shared (775)', octal: '775' },
  { name: 'Full (777)', octal: '777' },
  { name: 'Read-only (444)', octal: '444' },
  { name: 'Script (700)', octal: '700' },
  { name: 'Setuid (4755)', octal: '4755' },
]

function octalToPerms(octal: string): Record<PermGroup, Record<PermBit, boolean>> {
  const result: Record<PermGroup, Record<PermBit, boolean>> = {
    owner: { read: false, write: false, execute: false },
    group: { read: false, write: false, execute: false },
    others: { read: false, write: false, execute: false },
  }
  const digits = octal.replace(/^0*/, '').padStart(3, '0').slice(-3)
  GROUPS.forEach((g, i) => {
    const v = parseInt(digits[i])
    if (!isNaN(v)) {
      result[g].read = (v & 4) !== 0
      result[g].write = (v & 2) !== 0
      result[g].execute = (v & 1) !== 0
    }
  })
  return result
}

function permsToOctal(perms: Record<PermGroup, Record<PermBit, boolean>>): string {
  return GROUPS.map(g => {
    let v = 0
    PERM_BITS.forEach(b => { if (perms[g][b]) v += PERM_VALUES[b] })
    return v
  }).join('')
}

function permsToSymbolic(perms: Record<PermGroup, Record<PermBit, boolean>>): string {
  return GROUPS.map(g =>
    PERM_BITS.map(b => perms[g][b] ? PERM_SYMBOLS[b] : '-').join('')
  ).join('')
}

export default function ChmodCalculator() {
  const [perms, setPerms] = useState<Record<PermGroup, Record<PermBit, boolean>>>({
    owner: { read: true, write: true, execute: false },
    group: { read: true, write: false, execute: false },
    others: { read: true, write: false, execute: false },
  })
  const [octalInput, setOctalInput] = useState('')

  const octal = useMemo(() => permsToOctal(perms), [perms])
  const symbolic = useMemo(() => permsToSymbolic(perms), [perms])
  const command = `chmod ${octal} file`

  const toggle = (group: PermGroup, bit: PermBit) => {
    setPerms(prev => ({
      ...prev,
      [group]: { ...prev[group], [bit]: !prev[group][bit] },
    }))
  }

  const applyOctal = () => {
    const v = octalInput.replace(/\s/g, '')
    if (!/^[0-7]{3,4}$/.test(v)) return
    setPerms(octalToPerms(v))
  }

  const applyPreset = (oct: string) => {
    setPerms(octalToPerms(oct))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Chmod Calculator</h2>
        <p className="text-sm text-gray-400">Calculate file permissions — numeric, symbolic, and command</p>
      </div>

      {/* Checkbox Grid */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-sm font-medium text-gray-400 text-left p-2">Permission</th>
              {PERM_BITS.map(b => (
                <th key={b} className="text-sm font-medium text-gray-400 text-center p-2 capitalize">{b[0].toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map(g => (
              <tr key={g} className="border-t border-gray-800">
                <td className="text-sm text-gray-300 p-2 font-medium">{GROUP_LABELS[g]}</td>
                {PERM_BITS.map(b => (
                  <td key={b} className="text-center p-2">
                    <input
                      type="checkbox"
                      checked={perms[g][b]}
                      onChange={() => toggle(g, b)}
                      className="h-4 w-4 rounded border-gray-600 bg-gray-900 text-teal-400 focus:ring-teal-400/50"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Presets */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-1.5 block">Common Presets</label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(p => (
            <button
              key={p.octal}
              onClick={() => applyPreset(p.octal)}
              className="rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-700 hover:text-gray-100 transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-400 uppercase">Numeric</span>
            <CopyButton text={octal} />
          </div>
          <code className="text-3xl font-mono text-teal-400">{octal}</code>
        </div>
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-400 uppercase">Symbolic</span>
            <CopyButton text={symbolic} />
          </div>
          <code className="text-3xl font-mono text-teal-400">{symbolic}</code>
        </div>
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-400 uppercase">Command</span>
            <CopyButton text={command} />
          </div>
          <code className="text-sm font-mono text-teal-400 break-all">{command}</code>
        </div>
      </div>

      {/* Reverse: Octal Input */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-1.5 block">Enter Octal (reverse lookup)</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={octalInput}
            onChange={(e) => setOctalInput(e.target.value)}
            placeholder="e.g. 755"
            maxLength={4}
            className="w-32 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm font-mono text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
          <button
            onClick={applyOctal}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}
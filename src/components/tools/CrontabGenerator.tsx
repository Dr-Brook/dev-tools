import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

type CronField = 'minute' | 'hour' | 'dayOfMonth' | 'month' | 'dayOfWeek'

const FIELDS: { key: CronField; label: string; min: number; max: number }[] = [
  { key: 'minute', label: 'Minute', min: 0, max: 59 },
  { key: 'hour', label: 'Hour', min: 0, max: 23 },
  { key: 'dayOfMonth', label: 'Day of Month', min: 1, max: 31 },
  { key: 'month', label: 'Month', min: 1, max: 12 },
  { key: 'dayOfWeek', label: 'Day of Week', min: 0, max: 6 },
]

const PRESETS = [
  { name: 'Every minute', values: { minute: '*', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Every 5 minutes', values: { minute: '*/5', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Every 15 minutes', values: { minute: '*/15', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Every 30 minutes', values: { minute: '*/30', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Hourly', values: { minute: '0', hour: '*', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Daily at midnight', values: { minute: '0', hour: '0', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Daily at noon', values: { minute: '0', hour: '12', dayOfMonth: '*', month: '*', dayOfWeek: '*' } },
  { name: 'Weekly (Sunday)', values: { minute: '0', hour: '0', dayOfMonth: '*', month: '*', dayOfWeek: '0' } },
  { name: 'Monthly', values: { minute: '0', hour: '0', dayOfMonth: '1', month: '*', dayOfWeek: '*' } },
  { name: 'Yearly', values: { minute: '0', hour: '0', dayOfMonth: '1', month: '1', dayOfWeek: '*' } },
]

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function describeCron(fields: Record<CronField, string>): string {
  const parts: string[] = []
  if (fields.minute !== '*') parts.push(`minute ${fields.minute}`)
  if (fields.hour !== '*') parts.push(`hour ${fields.hour}`)
  if (fields.dayOfMonth !== '*') parts.push(`day ${fields.dayOfMonth} of the month`)
  if (fields.month !== '*') parts.push(`in ${fields.month}`)
  if (fields.dayOfWeek !== '*') {
    const dow = parseInt(fields.dayOfWeek)
    parts.push(`on ${!isNaN(dow) ? DAY_NAMES[dow] : fields.dayOfWeek}`)
  }
  if (parts.length === 0) return 'Every minute'
  if (parts.length === 1) return `Every ${parts[0]}`
  return `At ${parts.join(', ')}`
}

function getNextRuns(fields: Record<CronField, string>, count: number): Date[] {
  const now = new Date()
  const results: Date[] = []
  const candidate = new Date(now.getTime() + 60000)
  candidate.setSeconds(0, 0)

  const match = (val: string, v: number): boolean => {
    if (val === '*') return true
    if (val.startsWith('*/')) {
      const step = parseInt(val.slice(2))
      return step > 0 && v % step === 0
    }
    return val.split(',').some(p => {
      if (p.includes('-')) {
        const [a, b] = p.split('-').map(Number)
        return v >= a && v <= b
      }
      return parseInt(p) === v
    })
  }

  for (let i = 0; i < count && candidate.getTime() < now.getTime() + 365 * 24 * 60 * 60 * 1000; ) {
    const m = candidate.getMinutes()
    const h = candidate.getHours()
    const dom = candidate.getDate()
    const mon = candidate.getMonth() + 1
    const dow = candidate.getDay()

    if (
      match(fields.minute, m) &&
      match(fields.hour, h) &&
      match(fields.dayOfMonth, dom) &&
      match(fields.month, mon) &&
      match(fields.dayOfWeek, dow)
    ) {
      results.push(new Date(candidate.getTime()))
      i++
    }
    candidate.setMinutes(candidate.getMinutes() + 1)
  }
  return results
}

function validateCron(expr: string): string | null {
  const parts = expr.trim().split(/\s+/)
  if (parts.length !== 5) return 'Expression must have 5 fields'
  const ranges = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 6]]
  for (let i = 0; i < 5; i++) {
    const p = parts[i]
    if (p === '*') continue
    const segments = p.split(',')
    for (const seg of segments) {
      if (seg.startsWith('*/')) {
        const step = parseInt(seg.slice(2))
        if (isNaN(step) || step <= 0) return `Invalid step in field ${i + 1}`
      } else if (seg.includes('-')) {
        const [a, b] = seg.split('-').map(Number)
        if (isNaN(a) || isNaN(b) || a < ranges[i][0] || b > ranges[i][1]) return `Range out of bounds in field ${i + 1}`
      } else {
        const v = parseInt(seg)
        if (isNaN(v) || v < ranges[i][0] || v > ranges[i][1]) return `Value out of bounds in field ${i + 1}`
      }
    }
  }
  return null
}

export default function CrontabGenerator() {
  const [fields, setFields] = useState<Record<CronField, string>>({
    minute: '*',
    hour: '*',
    dayOfMonth: '*',
    month: '*',
    dayOfWeek: '*',
  })
  const [parseInput, setParseInput] = useState('')
  const [parseError, setParseError] = useState('')

  const cronExpression = `${fields.minute} ${fields.hour} ${fields.dayOfMonth} ${fields.month} ${fields.dayOfWeek}`
  const description = describeCron(fields)
  const nextRuns = useMemo(() => getNextRuns(fields, 5), [cronExpression])

  const updateField = (key: CronField, value: string) => {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  const applyPreset = (preset: typeof PRESETS[number]) => {
    setFields({ ...preset.values })
  }

  const parseExpression = () => {
    const err = validateCron(parseInput)
    if (err) {
      setParseError(err)
      return
    }
    const parts = parseInput.trim().split(/\s+/)
    setFields({
      minute: parts[0],
      hour: parts[1],
      dayOfMonth: parts[2],
      month: parts[3],
      dayOfWeek: parts[4],
    })
    setParseError('')
    setParseInput('')
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Crontab Generator</h2>
        <p className="text-sm text-gray-400">Build, validate, and understand cron expressions</p>
      </div>

      {/* Presets */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-1.5 block">Common Presets</label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => applyPreset(p)}
              className="rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-300 hover:bg-gray-700 hover:text-gray-100 transition-colors"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Builder */}
      <div className="grid grid-cols-5 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key} className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-400">{f.label} ({f.min}-{f.max})</label>
            <input
              type="text"
              value={fields[f.key]}
              onChange={(e) => updateField(f.key, e.target.value)}
              placeholder="*"
              className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
            />
          </div>
        ))}
      </div>

      {/* Output */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-300">Cron Expression</span>
          <CopyButton text={cronExpression} />
        </div>
        <code className="block text-2xl font-mono text-teal-400 text-center py-3">{cronExpression}</code>
        <p className="text-sm text-gray-400 text-center mt-2">{description}</p>
      </div>

      {/* Next Run Times */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <span className="text-sm font-medium text-gray-300 block mb-2">Next 5 Run Times</span>
        {nextRuns.length > 0 ? (
          <ul className="space-y-1">
            {nextRuns.map((d, i) => (
              <li key={i} className="text-sm font-mono text-gray-200">
                {d.toLocaleString()}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">No matching dates found</p>
        )}
      </div>

      {/* Validate Existing Expression */}
      <div>
        <label className="text-sm font-medium text-gray-300 mb-1.5 block">Validate Existing Expression</label>
        <div className="flex gap-2">
          <InputPanel
            label=""
            value={parseInput}
            onChange={setParseInput}
            placeholder="e.g. */5 * * * *"
            rows={1}
          />
          <button
            onClick={parseExpression}
            className="shrink-0 rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-end"
          >
            Parse
          </button>
        </div>
        {parseError && <p className="text-sm text-red-400 mt-1">{parseError}</p>}
      </div>
    </div>
  )
}
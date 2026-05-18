import CopyButton from './CopyButton'

interface OutputPanelProps {
  label?: string
  value: string
  rows?: number
  className?: string
}

export default function OutputPanel({
  label = 'Output',
  value,
  rows = 8,
  className = '',
}: OutputPanelProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        {value && <CopyButton text={value} />}
      </div>
      <textarea
        value={value}
        readOnly
        rows={rows}
        className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100"
      />
    </div>
  )
}
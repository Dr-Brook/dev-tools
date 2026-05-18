import { useClipboard } from '../../hooks/useClipboard'

interface CopyButtonProps {
  text: string
  className?: string
}

export default function CopyButton({ text, className = '' }: CopyButtonProps) {
  const { copied, copy } = useClipboard()

  return (
    <button
      onClick={() => copy(text)}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        copied
          ? 'bg-teal-400/20 text-teal-400'
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
      } ${className}`}
    >
      {copied ? '✓ Copied!' : 'Copy'}
    </button>
  )
}
import { useLocation } from 'react-router'
import { tools } from '../../tools'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation()
  const current = tools.find((t) => t.path === location.pathname)

  return (
    <header className="flex h-14 items-center gap-3 border-b border-gray-800 bg-gray-900 px-4">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-800 hover:text-gray-200 md:hidden"
        aria-label="Menu"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div>
        {current ? (
          <div className="flex items-center gap-2">
            <span className="text-lg">{current.icon}</span>
            <h2 className="text-lg font-semibold text-gray-100">{current.name}</h2>
          </div>
        ) : (
          <h2 className="text-lg font-semibold text-gray-100">Dev Tools</h2>
        )}
      </div>
    </header>
  )
}
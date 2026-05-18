import { NavLink } from 'react-router'
import { tools } from '../../tools'

interface SidebarProps {
  onClose: () => void
}

export default function Sidebar({ onClose }: SidebarProps) {
  return (
    <aside className="flex h-full w-60 flex-col border-r border-gray-800 bg-gray-900">
      <div className="flex items-center gap-2 border-b border-gray-800 px-4 py-4">
        <span className="text-xl">🛠️</span>
        <h1 className="text-lg font-bold text-teal-400">Dev Tools</h1>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {tools.map((tool) => (
          <NavLink
            key={tool.path}
            to={tool.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-gray-800 text-teal-400'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
              }`
            }
          >
            <span className="w-6 text-center">{tool.icon}</span>
            <span>{tool.name}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-gray-800 px-4 py-3 text-xs text-gray-600">
        100% client-side • No tracking
      </div>
    </aside>
  )
}
interface Tab {
  id: string
  label: string
}

interface TabSwitcherProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (id: string) => void
  className?: string
}

export default function TabSwitcher({
  tabs,
  activeTab,
  onTabChange,
  className = '',
}: TabSwitcherProps) {
  return (
    <div className={`flex gap-1 rounded-lg bg-gray-900 p-1 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? 'bg-gray-800 text-teal-400 shadow-sm'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
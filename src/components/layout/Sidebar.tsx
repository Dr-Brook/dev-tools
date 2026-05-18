import { NavLink } from 'react-router'
import { tools } from '../../tools'

interface SidebarProps {
  onClose: () => void
}

// Category definitions with icons
const CATEGORIES: { name: string; icon: string; paths: string[] }[] = [
  {
    name: '🔐 Crypto & Security',
    icon: '🔐',
    paths: ['/hash', '/bcrypt', '/encrypt', '/hmac', '/otp', '/password', '/password-generator', '/rsa-keygen', '/bip39', '/sri-hash', '/hash-identifier', '/cert-decoder', '/safelink-decoder']
  },
  {
    name: '🔑 Auth & Tokens',
    icon: '🔑',
    paths: ['/jwt', '/jwt-builder', '/basic-auth', '/token', '/uuid']
  },
  {
    name: '📝 Text & Strings',
    icon: '📝',
    paths: ['/regex', '/case-converter', '/html-entities', '/slugify', '/obfuscator', '/text-stats', '/list-converter', '/nato', '/text-binary', '/text-unicode', '/unicode-normalize', '/unicode-search', '/user-agent-parser']
  },
  {
    name: '📊 Data Formats',
    icon: '📊',
    paths: ['/json', '/json-minify', '/json-csv', '/json-diff', '/yaml-json', '/yaml-toml', '/json-toml', '/xml-json', '/xml-formatter', '/markdown-html', '/sql-formatter', '/graphql-formatter', '/yaml-formatter', '/protobuf-decoder']
  },
  {
    name: '🌐 Network & Web',
    icon: '🌐',
    paths: ['/url', '/url-parser', '/cors-builder', '/csp-analyzer', '/http-status', '/og-meta', '/dns-lookup', '/email-auth-checker', '/email-headers', '/email-normalizer', '/mime-types']
  },
  {
    name: '🔢 Encoders & Converters',
    icon: '🔢',
    paths: ['/base64', '/base64-file', '/base-converter', '/roman-numeral', '/punycode', '/css-units', '/temperature', '/ipv4-converter', '/ipv4-subnet', '/ipv4-range', '/ipv6-ula']
  },
  {
    name: '🎨 Visual & Media',
    icon: '🎨',
    paths: ['/color', '/color-from-image', '/qr-code', '/wifi-qr', '/svg-placeholder', '/ascii-art', '/emoji-picker', '/camera']
  },
  {
    name: '🔧 DevOps & System',
    icon: '🔧',
    paths: ['/crontab', '/chmod', '/docker-to-compose', '/git-cheatsheet', '/regex-cheatsheet', '/random-port', '/device-info', '/hex-viewer']
  },
  {
    name: '🧮 Calculators',
    icon: '🧮',
    paths: ['/math-evaluator', '/percentage', '/eta-calculator', '/timestamp', '/chronometer', '/benchmark']
  },
  {
    name: '🛠️ Utilities',
    icon: '🛠️',
    paths: ['/diff', '/phone-parser', '/iban-validator', '/numeronym', '/lorem-ipsum', '/keycode', '/cyberchef-ops', '/html-editor']
  },
]

// Build a path -> tool map
const toolMap = new Map<string, typeof tools[number]>()
tools.forEach(t => toolMap.set(t.path, t))

export default function Sidebar({ onClose }: SidebarProps) {
  return (
    <aside className="flex h-full w-60 flex-col border-r border-gray-800 bg-gray-900">
      <div className="flex items-center gap-2 border-b border-gray-800 px-4 py-4">
        <span className="text-xl">🛠️</span>
        <h1 className="text-lg font-bold text-teal-400">Dev Tools</h1>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        {CATEGORIES.map((cat) => {
          const catTools = cat.paths
            .map(p => toolMap.get(p))
            .filter((t): t is typeof tools[number] => !!t)
          if (catTools.length === 0) return null
          return (
            <div key={cat.name} className="mb-3">
              <div className="px-3 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {cat.name}
              </div>
              {catTools.map((tool) => (
                <NavLink
                  key={tool.path}
                  to={tool.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-gray-800 text-teal-400'
                        : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                    }`
                  }
                >
                  <span className="w-5 text-center text-xs">{tool.icon}</span>
                  <span className="truncate">{tool.name}</span>
                </NavLink>
              ))}
            </div>
          )
        })}
        {/* Show any uncategorized tools */}
        {(() => {
          const categorizedPaths = new Set(CATEGORIES.flatMap(c => c.paths))
          const uncategorized = tools.filter(t => !categorizedPaths.has(t.path))
          if (uncategorized.length === 0) return null
          return (
            <div className="mb-3">
              <div className="px-3 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                📦 Other
              </div>
              {uncategorized.map((tool) => (
                <NavLink
                  key={tool.path}
                  to={tool.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      isActive
                      ? 'bg-gray-800 text-teal-400'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                    }`
                  }
                >
                  <span className="w-5 text-center text-xs">{tool.icon}</span>
                  <span className="truncate">{tool.name}</span>
                </NavLink>
              ))}
            </div>
          )
        })()}
      </nav>
      <div className="border-t border-gray-800 px-4 py-3 text-xs text-gray-600">
        101 tools • 100% client-side
      </div>
    </aside>
  )
}
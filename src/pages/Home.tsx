import { Link } from 'react-router'
import { tools } from '../tools'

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

const toolMap = new Map<string, typeof tools[number]>()
tools.forEach(t => toolMap.set(t.path, t))

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-100">Developer Tools</h1>
        <p className="mt-1 text-gray-400">
          101 fast, private, client-side utilities. No data leaves your browser.
        </p>
      </div>
      <div className="space-y-8">
        {CATEGORIES.map((cat) => {
          const catTools = cat.paths.map(p => toolMap.get(p)).filter((t): t is typeof tools[number] => !!t)
          if (catTools.length === 0) return null
          return (
            <div key={cat.name}>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">{cat.name}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {catTools.map((tool) => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    className="group rounded-xl border border-gray-800 bg-gray-900 p-4 transition-colors hover:border-teal-400/30 hover:bg-gray-800"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{tool.icon}</span>
                      <div>
                        <h3 className="font-semibold text-gray-100 group-hover:text-teal-400 text-sm">
                          {tool.name}
                        </h3>
                        <p className="text-xs text-gray-500">{tool.description}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
        {/* Uncategorized tools */}
        {(() => {
          const categorizedPaths = new Set(CATEGORIES.flatMap(c => c.paths))
          const uncategorized = tools.filter(t => !categorizedPaths.has(t.path))
          if (uncategorized.length === 0) return null
          return (
            <div>
              <h2 className="text-lg font-semibold text-gray-200 mb-3">📦 Other</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {uncategorized.map((tool) => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    className="group rounded-xl border border-gray-800 bg-gray-900 p-4 transition-colors hover:border-teal-400/30 hover:bg-gray-800"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{tool.icon}</span>
                      <div>
                        <h3 className="font-semibold text-gray-100 group-hover:text-teal-400 text-sm">
                          {tool.name}
                        </h3>
                        <p className="text-xs text-gray-500">{tool.description}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
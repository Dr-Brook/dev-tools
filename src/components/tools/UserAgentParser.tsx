import { useState, useEffect } from 'react'
import CopyButton from '../shared/CopyButton'

interface ParsedUA {
  browser: { name: string; version: string; engine: string }
  os: { name: string; version: string }
  device: { type: string; brand: string; model: string }
  cpu: { architecture: string }
  raw: string
}

function parseUA(ua: string): ParsedUA {
  const result: ParsedUA = {
    browser: { name: 'Unknown', version: '', engine: '' },
    os: { name: 'Unknown', version: '' },
    device: { type: 'Desktop', brand: '', model: '' },
    cpu: { architecture: '' },
    raw: ua,
  }

  // Engine
  if (ua.includes('AppleWebKit/')) {
    const m = ua.match(/AppleWebKit\/([\d.]+)/)
    result.browser.engine = 'WebKit' + (m ? ` ${m[1]}` : '')
  } else if (ua.includes('Gecko/')) {
    result.browser.engine = 'Gecko'
  }

  // Browser
  if (ua.includes('Firefox/')) {
    const m = ua.match(/Firefox\/([\d.]+)/)
    result.browser.name = 'Firefox'
    result.browser.version = m?.[1] ?? ''
    result.browser.engine = 'Gecko'
  } else if (ua.includes('Edg/')) {
    const m = ua.match(/Edg\/([\d.]+)/)
    result.browser.name = 'Edge'
    result.browser.version = m?.[1] ?? ''
  } else if (ua.includes('OPR/') || ua.includes('Opera/')) {
    const m = ua.match(/(?:OPR|Opera)\/([\d.]+)/)
    result.browser.name = 'Opera'
    result.browser.version = m?.[1] ?? ''
  } else if (ua.includes('Chrome/') && !ua.includes('Edg/')) {
    const m = ua.match(/Chrome\/([\d.]+)/)
    result.browser.name = 'Chrome'
    result.browser.version = m?.[1] ?? ''
  } else if (ua.includes('Safari/') && !ua.includes('Chrome/')) {
    const m = ua.match(/Version\/([\d.]+)/)
    result.browser.name = 'Safari'
    result.browser.version = m?.[1] ?? ''
  }

  // OS
  if (ua.includes('Windows NT')) {
    result.os.name = 'Windows'
    const verMap: Record<string, string> = {
      '10.0': '10/11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.1': 'XP',
    }
    const m = ua.match(/Windows NT ([\d.]+)/)
    result.os.version = m ? (verMap[m[1]] ?? m[1]) : ''
  } else if (ua.includes('Mac OS X')) {
    result.os.name = 'macOS'
    const m = ua.match(/Mac OS X ([\d_]+)/)
    result.os.version = m ? m[1].replace(/_/g, '.') : ''
  } else if (ua.includes('Android')) {
    result.os.name = 'Android'
    const m = ua.match(/Android ([\d.]+)/)
    result.os.version = m?.[1] ?? ''
  } else if (ua.includes('iPhone') || ua.includes('iPad')) {
    result.os.name = ua.includes('iPad') ? 'iPadOS' : 'iOS'
    const m = ua.match(/OS ([\d_]+)/)
    result.os.version = m ? m[1].replace(/_/g, '.') : ''
  } else if (ua.includes('Linux')) {
    result.os.name = 'Linux'
  } else if (ua.includes('CrOS')) {
    result.os.name = 'Chrome OS'
  }

  // Device type
  if (ua.includes('Mobi') || ua.includes('iPhone')) {
    result.device.type = 'Mobile'
  } else if (ua.includes('iPad') || ua.includes('Tablet')) {
    result.device.type = 'Tablet'
  } else if (ua.includes('Smart-TV') || ua.includes('SmartTV')) {
    result.device.type = 'Smart TV'
  } else if (ua.includes('Bot') || ua.includes('bot') || ua.includes('crawl') || ua.includes('Spider')) {
    result.device.type = 'Bot'
  }

  // Device brand/model for mobile
  if (ua.includes('iPhone')) {
    result.device.brand = 'Apple'
    result.device.model = 'iPhone'
  } else if (ua.includes('iPad')) {
    result.device.brand = 'Apple'
    result.device.model = 'iPad'
  } else if (ua.includes('Samsung') || ua.includes('SM-') || ua.includes('Galaxy')) {
    result.device.brand = 'Samsung'
    const m = ua.match(/(SM-[\w]+)/)
    result.device.model = m?.[1] ?? 'Galaxy'
  } else if (ua.includes('Pixel')) {
    result.device.brand = 'Google'
    result.device.model = 'Pixel'
  }

  // CPU architecture
  if (ua.includes('x86_64') || ua.includes('Win64') || ua.includes('x86-64') || ua.includes('amd64')) {
    result.cpu.architecture = 'x86_64'
  } else if (ua.includes('arm64') || ua.includes('aarch64') || ua.includes('ARM64')) {
    result.cpu.architecture = 'arm64'
  } else if (ua.includes('arm') || ua.includes('ARM')) {
    result.cpu.architecture = 'arm'
  } else if (ua.includes('ia64') || ua.includes('IA64')) {
    result.cpu.architecture = 'ia64'
  }

  return result
}

export default function UserAgentParser() {
  const [input, setInput] = useState('')
  const [parsed, setParsed] = useState<ParsedUA | null>(null)
  const [autoDetected, setAutoDetected] = useState('')

  useEffect(() => {
    setAutoDetected(navigator.userAgent)
  }, [])

  const parse = () => {
    if (!input.trim()) return
    setParsed(parseUA(input.trim()))
  }

  const useAutoDetected = () => {
    setInput(autoDetected)
    setParsed(parseUA(autoDetected))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">User-Agent Parser</h2>
        <p className="text-sm text-gray-400">Parse user agent strings into browser, OS, device, and CPU info</p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-300">User Agent String</label>
          <button
            onClick={useAutoDetected}
            className="text-xs text-teal-400 hover:text-teal-300"
          >
            Use current browser
          </button>
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a user agent string..."
          rows={3}
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <button
        onClick={parse}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Parse
      </button>

      {parsed && (
        <div className="space-y-3">
          {/* Raw */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">Raw User Agent</h3>
              <CopyButton text={parsed.raw} />
            </div>
            <p className="text-xs text-gray-300 break-all font-mono">{parsed.raw}</p>
          </div>

          {/* Browser */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">🌐 Browser</h3>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div><span className="text-gray-400">Name:</span> <span className="text-gray-100">{parsed.browser.name}</span></div>
              <div><span className="text-gray-400">Version:</span> <span className="text-gray-100">{parsed.browser.version || '—'}</span></div>
              <div><span className="text-gray-400">Engine:</span> <span className="text-gray-100">{parsed.browser.engine || '—'}</span></div>
            </div>
          </div>

          {/* OS */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">💻 Operating System</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-400">Name:</span> <span className="text-gray-100">{parsed.os.name}</span></div>
              <div><span className="text-gray-400">Version:</span> <span className="text-gray-100">{parsed.os.version || '—'}</span></div>
            </div>
          </div>

          {/* Device */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">📱 Device</h3>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div><span className="text-gray-400">Type:</span> <span className="text-gray-100">{parsed.device.type}</span></div>
              <div><span className="text-gray-400">Brand:</span> <span className="text-gray-100">{parsed.device.brand || '—'}</span></div>
              <div><span className="text-gray-400">Model:</span> <span className="text-gray-100">{parsed.device.model || '—'}</span></div>
            </div>
          </div>

          {/* CPU */}
          {parsed.cpu.architecture && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
              <h3 className="text-sm font-semibold text-teal-400 mb-2">⚙️ CPU</h3>
              <div className="text-sm"><span className="text-gray-400">Architecture:</span> <span className="text-gray-100">{parsed.cpu.architecture}</span></div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
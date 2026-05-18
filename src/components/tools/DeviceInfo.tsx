import { useState, useEffect } from 'react'
import CopyButton from '../shared/CopyButton'

interface DeviceData {
  screen: { width: number; height: number; availWidth: number; availHeight: number; colorDepth: number; pixelDepth: number; orientation?: string }
  viewport: { width: number; height: number }
  pixelRatio: number
  userAgent: string
  browser: { name: string; version: string }
  os: { name: string; version: string }
  device: string
  language: string
  cookies: boolean
  online: boolean
  cores: number
  memory?: number
  touch: boolean
  network?: { effectiveType?: string; downlink?: number; rtt?: number }
}

function detectBrowser(ua: string): { name: string; version: string } {
  if (ua.includes('Firefox/')) {
    const v = ua.split('Firefox/')[1]?.split(' ')[0] || ''
    return { name: 'Firefox', version: v }
  }
  if (ua.includes('Edg/')) {
    const v = ua.split('Edg/')[1]?.split(' ')[0] || ''
    return { name: 'Edge', version: v }
  }
  if (ua.includes('Chrome/')) {
    const v = ua.split('Chrome/')[1]?.split(' ')[0]?.split('/')[0] || ''
    return { name: 'Chrome', version: v }
  }
  if (ua.includes('Safari/') && !ua.includes('Chrome')) {
    const v = ua.split('Version/')[1]?.split(' ')[0] || ''
    return { name: 'Safari', version: v }
  }
  return { name: 'Unknown', version: '' }
}

function detectOS(ua: string): { name: string; version: string } {
  if (ua.includes('Windows NT 10')) return { name: 'Windows', version: '10/11' }
  if (ua.includes('Windows')) return { name: 'Windows', version: '' }
  if (ua.includes('Mac OS X')) {
    const v = ua.match(/Mac OS X ([\d_]+)/)?.[1]?.replace(/_/g, '.') || ''
    return { name: 'macOS', version: v }
  }
  if (ua.includes('Linux')) return { name: 'Linux', version: '' }
  if (ua.includes('Android')) {
    const v = ua.match(/Android ([\d.]+)/)?.[1] || ''
    return { name: 'Android', version: v }
  }
  if (ua.includes('iPhone') || ua.includes('iPad')) {
    const v = ua.match(/OS ([\d_]+)/)?.[1]?.replace(/_/g, '.') || ''
    return { name: 'iOS', version: v }
  }
  return { name: 'Unknown', version: '' }
}

function getDevice(ua: string): string {
  if (/iPhone/.test(ua)) return 'iPhone'
  if (/iPad/.test(ua)) return 'iPad'
  if (/Android/.test(ua)) return 'Android'
  if (/Macintosh/.test(ua)) return 'Desktop (Mac)'
  if (/Windows/.test(ua)) return 'Desktop (Windows)'
  if (/Linux/.test(ua)) return 'Desktop (Linux)'
  return 'Unknown'
}

export default function DeviceInfo() {
  const [info, setInfo] = useState<DeviceData | null>(null)

  useEffect(() => {
    const nav = navigator as any
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection
    setInfo({
      screen: {
        width: screen.width,
        height: screen.height,
        availWidth: screen.availWidth,
        availHeight: screen.availHeight,
        colorDepth: screen.colorDepth,
        pixelDepth: screen.pixelDepth,
        orientation: screen.orientation?.type,
      },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      pixelRatio: window.devicePixelRatio,
      userAgent: navigator.userAgent,
      browser: detectBrowser(navigator.userAgent),
      os: detectOS(navigator.userAgent),
      device: getDevice(navigator.userAgent),
      language: navigator.language,
      cookies: navigator.cookieEnabled,
      online: navigator.onLine,
      cores: navigator.hardwareConcurrency || 0,
      memory: nav.deviceMemory,
      touch: 'ontouchstart' in window || nav.maxTouchPoints > 0,
      network: conn ? {
        effectiveType: conn.effectiveType,
        downlink: conn.downlink,
        rtt: conn.rtt,
      } : undefined,
    })
  }, [])

  if (!info) return null

  const asJson = JSON.stringify(info, null, 2)

  const sections = [
    {
      title: 'Screen',
      items: [
        { label: 'Resolution', value: `${info.screen.width} × ${info.screen.height}` },
        { label: 'Available', value: `${info.screen.availWidth} × ${info.screen.availHeight}` },
        { label: 'Viewport', value: `${info.viewport.width} × ${info.viewport.height}` },
        { label: 'Pixel Ratio', value: `${info.pixelRatio}x` },
        { label: 'Color Depth', value: `${info.screen.colorDepth}-bit` },
        ...(info.screen.orientation ? [{ label: 'Orientation', value: info.screen.orientation }] : []),
      ],
    },
    {
      title: 'Browser',
      items: [
        { label: 'Browser', value: `${info.browser.name} ${info.browser.version}` },
        { label: 'OS', value: `${info.os.name} ${info.os.version}`.trim() },
        { label: 'Device', value: info.device },
        { label: 'Language', value: info.language },
        { label: 'Cookies', value: info.cookies ? 'Enabled' : 'Disabled' },
        { label: 'Online', value: info.online ? 'Yes' : 'No' },
      ],
    },
    {
      title: 'Hardware',
      items: [
        { label: 'CPU Cores', value: String(info.cores) },
        ...(info.memory ? [{ label: 'Memory', value: `${info.memory} GB` }] : []),
        { label: 'Touch', value: info.touch ? 'Supported' : 'Not supported' },
      ],
    },
    ...(info.network ? [{
      title: 'Network',
      items: [
        ...(info.network.effectiveType ? [{ label: 'Type', value: info.network.effectiveType.toUpperCase() }] : []),
        ...(info.network.downlink ? [{ label: 'Downlink', value: `${info.network.downlink} Mbps` }] : []),
        ...(info.network.rtt ? [{ label: 'RTT', value: `${info.network.rtt} ms` }] : []),
      ],
    }] : []),
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Device Information</h2>
        <p className="text-sm text-gray-400">Screen, browser, OS, and network details</p>
      </div>

      <div className="flex justify-end">
        <CopyButton text={asJson} />
      </div>

      {sections.map(section => (
        <div key={section.title} className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="text-sm font-semibold text-teal-400 mb-3">{section.title}</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
            {section.items.map(item => (
              <div key={item.label} className="flex justify-between py-1 border-b border-gray-800 last:border-0">
                <dt className="text-sm text-gray-400">{item.label}</dt>
                <dd className="text-sm font-mono text-gray-200">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-teal-400">User Agent</h3>
          <CopyButton text={info.userAgent} />
        </div>
        <p className="text-xs text-gray-400 break-all font-mono">{info.userAgent}</p>
      </div>
    </div>
  )
}
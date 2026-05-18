export const tools = [
  { path: '/json', name: 'JSON Formatter', icon: '{ }', description: 'Pretty print, minify, validate JSON' },
  { path: '/regex', name: 'Regex Tester', icon: '.*', description: 'Test regex patterns with live matching' },
  { path: '/jwt', name: 'JWT Decoder', icon: '🔑', description: 'Decode and inspect JWT tokens' },
  { path: '/base64', name: 'Base64', icon: '📦', description: 'Encode and decode Base64 strings' },
  { path: '/url', name: 'URL Encoder', icon: '🔗', description: 'Encode and decode URLs' },
  { path: '/hash', name: 'Hash Generator', icon: '#️⃣', description: 'Generate SHA-256 and SHA-512 hashes' },
  { path: '/uuid', name: 'UUID Generator', icon: '🆔', description: 'Generate UUID v4 and v7' },
  { path: '/color', name: 'Color Converter', icon: '🎨', description: 'Convert between HEX, RGB, HSL' },
  { path: '/timestamp', name: 'Timestamp', icon: '⏱️', description: 'Convert Unix timestamps and dates' },
  { path: '/diff', name: 'Diff Checker', icon: '📝', description: 'Compare text differences' },
] as const

export type Tool = (typeof tools)[number]
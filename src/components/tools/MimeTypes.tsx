import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface MimeEntry { ext: string; mime: string; desc: string }

const MIME_DB: Record<string, MimeEntry[]> = {
  '.txt': [{ ext: '.txt', mime: 'text/plain', desc: 'Plain text' }],
  '.html': [{ ext: '.html', mime: 'text/html', desc: 'HTML document' }],
  '.htm': [{ ext: '.htm', mime: 'text/html', desc: 'HTML document' }],
  '.css': [{ ext: '.css', mime: 'text/css', desc: 'CSS stylesheet' }],
  '.js': [{ ext: '.js', mime: 'application/javascript', desc: 'JavaScript' }],
  '.mjs': [{ ext: '.mjs', mime: 'application/javascript', desc: 'ES Module' }],
  '.json': [{ ext: '.json', mime: 'application/json', desc: 'JSON data' }],
  '.xml': [{ ext: '.xml', mime: 'application/xml', desc: 'XML document' }],
  '.csv': [{ ext: '.csv', mime: 'text/csv', desc: 'CSV data' }],
  '.md': [{ ext: '.md', mime: 'text/markdown', desc: 'Markdown' }],
  '.yaml': [{ ext: '.yaml', mime: 'text/yaml', desc: 'YAML' }],
  '.yml': [{ ext: '.yml', mime: 'text/yaml', desc: 'YAML' }],
  '.svg': [{ ext: '.svg', mime: 'image/svg+xml', desc: 'SVG image' }],
  '.png': [{ ext: '.png', mime: 'image/png', desc: 'PNG image' }],
  '.jpg': [{ ext: '.jpg', mime: 'image/jpeg', desc: 'JPEG image' }],
  '.jpeg': [{ ext: '.jpeg', mime: 'image/jpeg', desc: 'JPEG image' }],
  '.gif': [{ ext: '.gif', mime: 'image/gif', desc: 'GIF image' }],
  '.webp': [{ ext: '.webp', mime: 'image/webp', desc: 'WebP image' }],
  '.ico': [{ ext: '.ico', mime: 'image/x-icon', desc: 'Icon' }],
  '.bmp': [{ ext: '.bmp', mime: 'image/bmp', desc: 'BMP image' }],
  '.tiff': [{ ext: '.tiff', mime: 'image/tiff', desc: 'TIFF image' }],
  '.avif': [{ ext: '.avif', mime: 'image/avif', desc: 'AVIF image' }],
  '.mp3': [{ ext: '.mp3', mime: 'audio/mpeg', desc: 'MP3 audio' }],
  '.wav': [{ ext: '.wav', mime: 'audio/wav', desc: 'WAV audio' }],
  '.ogg': [{ ext: '.ogg', mime: 'audio/ogg', desc: 'OGG audio' }],
  '.flac': [{ ext: '.flac', mime: 'audio/flac', desc: 'FLAC audio' }],
  '.aac': [{ ext: '.aac', mime: 'audio/aac', desc: 'AAC audio' }],
  '.m4a': [{ ext: '.m4a', mime: 'audio/mp4', desc: 'M4A audio' }],
  '.mp4': [{ ext: '.mp4', mime: 'video/mp4', desc: 'MP4 video' }],
  '.webm': [{ ext: '.webm', mime: 'video/webm', desc: 'WebM video' }],
  '.avi': [{ ext: '.avi', mime: 'video/x-msvideo', desc: 'AVI video' }],
  '.mov': [{ ext: '.mov', mime: 'video/quicktime', desc: 'QuickTime video' }],
  '.mkv': [{ ext: '.mkv', mime: 'video/x-matroska', desc: 'Matroska video' }],
  '.mpeg': [{ ext: '.mpeg', mime: 'video/mpeg', desc: 'MPEG video' }],
  '.pdf': [{ ext: '.pdf', mime: 'application/pdf', desc: 'PDF document' }],
  '.doc': [{ ext: '.doc', mime: 'application/msword', desc: 'Word document' }],
  '.docx': [{ ext: '.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', desc: 'Word (OOXML)' }],
  '.xls': [{ ext: '.xls', mime: 'application/vnd.ms-excel', desc: 'Excel spreadsheet' }],
  '.xlsx': [{ ext: '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', desc: 'Excel (OOXML)' }],
  '.ppt': [{ ext: '.ppt', mime: 'application/vnd.ms-powerpoint', desc: 'PowerPoint' }],
  '.pptx': [{ ext: '.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', desc: 'PowerPoint (OOXML)' }],
  '.odt': [{ ext: '.odt', mime: 'application/vnd.oasis.opendocument.text', desc: 'OpenDocument text' }],
  '.zip': [{ ext: '.zip', mime: 'application/zip', desc: 'ZIP archive' }],
  '.gz': [{ ext: '.gz', mime: 'application/gzip', desc: 'Gzip archive' }],
  '.tar': [{ ext: '.tar', mime: 'application/x-tar', desc: 'Tar archive' }],
  '.rar': [{ ext: '.rar', mime: 'application/vnd.rar', desc: 'RAR archive' }],
  '.7z': [{ ext: '.7z', mime: 'application/x-7z-compressed', desc: '7-Zip archive' }],
  '.woff': [{ ext: '.woff', mime: 'font/woff', desc: 'WOFF font' }],
  '.woff2': [{ ext: '.woff2', mime: 'font/woff2', desc: 'WOFF2 font' }],
  '.ttf': [{ ext: '.ttf', mime: 'font/ttf', desc: 'TrueType font' }],
  '.otf': [{ ext: '.otf', mime: 'font/otf', desc: 'OpenType font' }],
  '.bin': [{ ext: '.bin', mime: 'application/octet-stream', desc: 'Binary data' }],
  '.exe': [{ ext: '.exe', mime: 'application/x-msdownload', desc: 'Windows executable' }],
  '.dmg': [{ ext: '.dmg', mime: 'application/x-apple-diskimage', desc: 'macOS disk image' }],
  '.iso': [{ ext: '.iso', mime: 'application/x-iso9660-image', desc: 'ISO image' }],
  '.sh': [{ ext: '.sh', mime: 'application/x-sh', desc: 'Shell script' }],
  '.py': [{ ext: '.py', mime: 'text/x-python', desc: 'Python script' }],
  '.rb': [{ ext: '.rb', mime: 'text/x-ruby', desc: 'Ruby script' }],
  '.java': [{ ext: '.java', mime: 'text/x-java-source', desc: 'Java source' }],
  '.ts': [{ ext: '.ts', mime: 'text/typescript', desc: 'TypeScript source' }],
  '.tsx': [{ ext: '.tsx', mime: 'text/tsx', desc: 'TypeScript JSX' }],
  '.jsx': [{ ext: '.jsx', mime: 'text/jsx', desc: 'JSX source' }],
  '.wasm': [{ ext: '.wasm', mime: 'application/wasm', desc: 'WebAssembly' }],
  '.toml': [{ ext: '.toml', mime: 'application/toml', desc: 'TOML config' }],
  '.sql': [{ ext: '.sql', mime: 'application/sql', desc: 'SQL script' }],
  '.graphql': [{ ext: '.graphql', mime: 'application/graphql', desc: 'GraphQL' }],
  '.proto': [{ ext: '.proto', mime: 'text/proto', desc: 'Protocol Buffers' }],
  '.pem': [{ ext: '.pem', mime: 'application/x-pem-file', desc: 'PEM certificate' }],
  '.crt': [{ ext: '.crt', mime: 'application/x-x509-ca-cert', desc: 'X.509 certificate' }],
  '.key': [{ ext: '.key', mime: 'application/pkcs8', desc: 'Private key' }],
  '.ics': [{ ext: '.ics', mime: 'text/calendar', desc: 'iCalendar' }],
  '.rtf': [{ ext: '.rtf', mime: 'application/rtf', desc: 'Rich Text Format' }],
  '.psd': [{ ext: '.psd', mime: 'image/vnd.adobe.photoshop', desc: 'Photoshop' }],
  '.epub': [{ ext: '.epub', mime: 'application/epub+zip', desc: 'EPUB ebook' }],
  '.m3u8': [{ ext: '.m3u8', mime: 'application/vnd.apple.mpegurl', desc: 'HLS playlist' }],
  '.map': [{ ext: '.map', mime: 'application/json', desc: 'Source map' }],
}

// Build reverse lookup: mime -> entries
const MIME_LOOKUP: Record<string, MimeEntry[]> = {}
for (const entries of Object.values(MIME_DB)) {
  for (const entry of entries) {
    if (!MIME_LOOKUP[entry.mime]) MIME_LOOKUP[entry.mime] = []
    if (!MIME_LOOKUP[entry.mime].some(e => e.ext === entry.ext)) {
      MIME_LOOKUP[entry.mime].push(entry)
    }
  }
}

const ALL_ENTRIES = Object.values(MIME_DB).flat()

export default function MimeTypes() {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')

  const results = useMemo(() => {
    const q = input.trim().toLowerCase()
    if (!q) return null
    // Extension lookup
    if (q.startsWith('.') || (!q.includes('/') && q.length < 10)) {
      const ext = q.startsWith('.') ? q : `.${q}`
      return MIME_DB[ext] ?? null
    }
    // MIME type lookup
    if (q.includes('/')) {
      return MIME_LOOKUP[q] ?? null
    }
    return null
  }, [input])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return ALL_ENTRIES.slice(0, 50)
    return ALL_ENTRIES.filter(
      e => e.ext.includes(q) || e.mime.includes(q) || e.desc.toLowerCase().includes(q)
    )
  }, [search])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">MIME Types</h2>
        <p className="text-sm text-gray-400">Look up MIME types by extension or file extensions by MIME type</p>
      </div>

      <InputPanel
        label="Enter extension (e.g. .html) or MIME type (e.g. text/html)"
        value={input}
        onChange={setInput}
        placeholder=".pdf or application/pdf"
        rows={1}
      />

      {results !== null && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          {results.length > 0 ? (
            <div className="space-y-2">
              {results.map((r, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                  <div className="space-y-1">
                    <div className="text-sm font-mono text-teal-300">{r.mime}</div>
                    <div className="text-xs text-gray-400">{r.desc}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-300 font-mono">{r.ext}</span>
                    <CopyButton text={r.mime} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No match found</p>
          )}
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-teal-400">Common MIME Types</h3>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter..."
            className="rounded border border-gray-700 bg-gray-800 px-2 py-1 text-xs text-gray-100 placeholder-gray-500 w-40"
          />
        </div>
        <div className="overflow-y-auto max-h-80">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="px-2 py-1.5 text-left text-gray-400">Extension</th>
                <th className="px-2 py-1.5 text-left text-gray-400">MIME Type</th>
                <th className="px-2 py-1.5 text-left text-gray-400">Description</th>
                <th className="px-2 py-1.5 text-right text-gray-400"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e, i) => (
                <tr key={i} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/50">
                  <td className="px-2 py-1.5 font-mono text-teal-300">{e.ext}</td>
                  <td className="px-2 py-1.5 font-mono text-gray-300">{e.mime}</td>
                  <td className="px-2 py-1.5 text-gray-400">{e.desc}</td>
                  <td className="px-2 py-1.5 text-right"><CopyButton text={e.mime} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
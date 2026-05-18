import { useState, useMemo } from 'react'

interface StatusCode {
  code: number
  name: string
  description: string
  category: string
}

const STATUS_CODES: StatusCode[] = [
  // 1xx
  { code: 100, name: 'Continue', description: 'Server received request headers, client should proceed', category: '1xx' },
  { code: 101, name: 'Switching Protocols', description: 'Server is switching protocols per client request', category: '1xx' },
  { code: 102, name: 'Processing', description: 'Server has received and is processing the request', category: '1xx' },
  // 2xx
  { code: 200, name: 'OK', description: 'Standard response for successful HTTP requests', category: '2xx' },
  { code: 201, name: 'Created', description: 'Request succeeded and a new resource was created', category: '2xx' },
  { code: 202, name: 'Accepted', description: 'Request accepted for processing, not yet completed', category: '2xx' },
  { code: 203, name: 'Non-Authoritative Information', description: 'Returned metadata from a local or third-party copy', category: '2xx' },
  { code: 204, name: 'No Content', description: 'Request succeeded but no content to return', category: '2xx' },
  { code: 205, name: 'Reset Content', description: 'Client should reset the document view', category: '2xx' },
  { code: 206, name: 'Partial Content', description: 'Partial resource returned per Range header', category: '2xx' },
  { code: 207, name: 'Multi-Status', description: 'Multiple status codes in a single response (WebDAV)', category: '2xx' },
  { code: 208, name: 'Already Reported', description: 'Members already reported in previous response (WebDAV)', category: '2xx' },
  { code: 226, name: 'IM Used', description: 'Server fulfilled GET request with instance manipulations', category: '2xx' },
  // 3xx
  { code: 300, name: 'Multiple Choices', description: 'Multiple options for the resource', category: '3xx' },
  { code: 301, name: 'Moved Permanently', description: 'Resource permanently moved to new URL', category: '3xx' },
  { code: 302, name: 'Found', description: 'Resource temporarily at different URL', category: '3xx' },
  { code: 303, name: 'See Other', description: 'Response to request at another URL using GET', category: '3xx' },
  { code: 304, name: 'Not Modified', description: 'Resource not modified since last request', category: '3xx' },
  { code: 305, name: 'Use Proxy', description: 'Requested resource must be accessed via proxy', category: '3xx' },
  { code: 307, name: 'Temporary Redirect', description: 'Temporary redirect preserving request method', category: '3xx' },
  { code: 308, name: 'Permanent Redirect', description: 'Permanent redirect preserving request method', category: '3xx' },
  // 4xx
  { code: 400, name: 'Bad Request', description: 'Server cannot process request due to client error', category: '4xx' },
  { code: 401, name: 'Unauthorized', description: 'Authentication required for resource', category: '4xx' },
  { code: 402, name: 'Payment Required', description: 'Payment required to access resource', category: '4xx' },
  { code: 403, name: 'Forbidden', description: 'Client does not have access rights', category: '4xx' },
  { code: 404, name: 'Not Found', description: 'Requested resource not found', category: '4xx' },
  { code: 405, name: 'Method Not Allowed', description: 'HTTP method not supported for resource', category: '4xx' },
  { code: 406, name: 'Not Acceptable', description: 'Content type not acceptable per Accept headers', category: '4xx' },
  { code: 407, name: 'Proxy Authentication Required', description: 'Client must authenticate with proxy', category: '4xx' },
  { code: 408, name: 'Request Timeout', description: 'Server timed out waiting for request', category: '4xx' },
  { code: 409, name: 'Conflict', description: 'Request conflicts with current state of server', category: '4xx' },
  { code: 410, name: 'Gone', description: 'Resource no longer available and no forwarding address', category: '4xx' },
  { code: 411, name: 'Length Required', description: 'Content-Length header required', category: '4xx' },
  { code: 412, name: 'Precondition Failed', description: 'Precondition in headers not met', category: '4xx' },
  { code: 413, name: 'Payload Too Large', description: 'Request entity larger than server limits', category: '4xx' },
  { code: 414, name: 'URI Too Long', description: 'URI longer than server can process', category: '4xx' },
  { code: 415, name: 'Unsupported Media Type', description: 'Media type not supported', category: '4xx' },
  { code: 416, name: 'Range Not Satisfiable', description: 'Requested range not satisfiable', category: '4xx' },
  { code: 417, name: 'Expectation Failed', description: 'Expect header cannot be met', category: '4xx' },
  { code: 418, name: "I'm a Teapot", description: 'Server is a teapot (RFC 2324)', category: '4xx' },
  { code: 421, name: 'Misdirected Request', description: 'Request directed at wrong server', category: '4xx' },
  { code: 422, name: 'Unprocessable Entity', description: 'Semantic errors in request', category: '4xx' },
  { code: 423, name: 'Locked', description: 'Resource is locked (WebDAV)', category: '4xx' },
  { code: 424, name: 'Failed Dependency', description: 'Request failed due to failed prerequisite (WebDAV)', category: '4xx' },
  { code: 425, name: 'Too Early', description: 'Server unwilling to risk processing the request', category: '4xx' },
  { code: 426, name: 'Upgrade Required', description: 'Client must upgrade protocol', category: '4xx' },
  { code: 428, name: 'Precondition Required', description: 'Origin server requires request to be conditional', category: '4xx' },
  { code: 429, name: 'Too Many Requests', description: 'User has sent too many requests', category: '4xx' },
  { code: 431, name: 'Request Header Fields Too Large', description: 'Header fields too large', category: '4xx' },
  { code: 451, name: 'Unavailable For Legal Reasons', description: 'Resource unavailable due to legal demands', category: '4xx' },
  // 5xx
  { code: 500, name: 'Internal Server Error', description: 'Generic server error response', category: '5xx' },
  { code: 501, name: 'Not Implemented', description: 'Server does not support request method', category: '5xx' },
  { code: 502, name: 'Bad Gateway', description: 'Invalid response from upstream server', category: '5xx' },
  { code: 503, name: 'Service Unavailable', description: 'Server temporarily unable to handle request', category: '5xx' },
  { code: 504, name: 'Gateway Timeout', description: 'Upstream server did not respond in time', category: '5xx' },
  { code: 505, name: 'HTTP Version Not Supported', description: 'HTTP version not supported by server', category: '5xx' },
  { code: 506, name: 'Variant Also Negotiates', description: 'Transparent content negotiation error', category: '5xx' },
  { code: 507, name: 'Insufficient Storage', description: 'Server out of storage (WebDAV)', category: '5xx' },
  { code: 508, name: 'Loop Detected', description: 'Server detected infinite loop (WebDAV)', category: '5xx' },
  { code: 510, name: 'Not Extended', description: 'Further extensions required', category: '5xx' },
  { code: 511, name: 'Network Authentication Required', description: 'Client must authenticate to access network', category: '5xx' },
]

const CATEGORIES = ['1xx', '2xx', '3xx', '4xx', '5xx'] as const

const CATEGORY_COLORS: Record<string, string> = {
  '1xx': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  '2xx': 'bg-green-500/20 text-green-400 border-green-500/30',
  '3xx': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  '4xx': 'bg-red-500/20 text-red-400 border-red-500/30',
  '5xx': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
}

export default function HttpStatus() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let codes = STATUS_CODES
    if (activeCategory) {
      codes = codes.filter((c) => c.category === activeCategory)
    }
    if (search) {
      const s = search.toLowerCase()
      codes = codes.filter((c) => c.code.toString().includes(s) || c.name.toLowerCase().includes(s) || c.description.toLowerCase().includes(s))
    }
    return codes
  }, [search, activeCategory])

  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by code or name..."
        className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
      />

      <div className="flex gap-2">
        <button
          onClick={() => setActiveCategory(null)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            activeCategory === null ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeCategory === cat ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {filtered.map((sc) => (
          <div
            key={sc.code}
            className={`rounded-lg border p-3 ${CATEGORY_COLORS[sc.category]}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-lg font-bold min-w-[48px]">{sc.code}</span>
              <div>
                <div className="font-medium">{sc.name}</div>
                <div className="text-sm opacity-80">{sc.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
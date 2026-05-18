import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

export default function BasicAuthGenerator() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const encoded = useMemo(() => {
    if (!username && !password) return ''
    return btoa(`${username}:${password}`)
  }, [username, password])

  const header = useMemo(() => {
    if (!encoded) return ''
    return `Authorization: Basic ${encoded}`
  }, [encoded])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username..."
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Password</label>
        <input
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password..."
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      {encoded && (
        <div className="flex flex-col gap-3">
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex flex-col gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-300">Base64 Encoded</span>
                  <CopyButton text={encoded} />
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-gray-200 font-mono break-all">
                  {encoded}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-300">Authorization Header</span>
                  <CopyButton text={header} />
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-teal-400 font-mono break-all">
                  {header}
                </div>
              </div>

              <div>
                <span className="text-sm font-medium text-gray-300">cURL Example</span>
                <div className="mt-1 flex items-center justify-between">
                  <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-gray-200 font-mono break-all flex-1">
                    curl -H "{header}" https://api.example.com
                  </div>
                  <CopyButton text={`curl -H "${header}" https://api.example.com`} className="ml-2" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import CopyButton from '../shared/CopyButton'

interface ParsedField {
  ports: string[]
  volumes: string[]
  envVars: string[]
  flags: string[]
  name?: string
  restart?: string
  network?: string
  image: string
  command?: string
  workdir?: string
  user?: string
  hostname?: string
  privileged: boolean
  init: boolean
  rm: boolean
  detach: boolean
  cpus?: string
  memory?: string
  dns?: string
}

function parseDockerRun(input: string): ParsedField | null {
  const tokens: string[] = []
  let current = ''
  let inQuote = false
  let quoteChar = ''

  for (const ch of input) {
    if (inQuote) {
      if (ch === quoteChar) { inQuote = false; continue }
      current += ch
    } else if (ch === '"' || ch === "'") {
      inQuote = true; quoteChar = ch
    } else if (ch === ' ' || ch === '\t') {
      if (current) { tokens.push(current); current = '' }
    } else {
      current += ch
    }
  }
  if (current) tokens.push(current)

  let startIdx = -1
  for (let i = 0; i < tokens.length - 1; i++) {
    const t = tokens[i].toLowerCase()
    const t2 = tokens[i + 1].toLowerCase()
    if ((t === 'docker' && t2 === 'run') || (t === 'docker' && tokens[i + 1].includes('run'))) {
      startIdx = i + 2
      break
    }
  }
  if (startIdx === -1) startIdx = 0

  const result: ParsedField = {
    ports: [], volumes: [], envVars: [], flags: [],
    image: '', privileged: false, init: false, rm: false, detach: false,
  }

  let i = startIdx
  while (i < tokens.length) {
    const t = tokens[i]
    if (t === '-p' || t === '--publish' || t === '--publish=') {
      const val = t.includes('=') ? t.split('=')[1] : tokens[++i]
      if (val) result.ports.push(val)
    } else if (t === '-v' || t === '--volume' || t.startsWith('--volume=')) {
      const val = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
      if (val) result.volumes.push(val)
    } else if (t === '-e' || t === '--env' || t.startsWith('--env=')) {
      const val = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
      if (val) result.envVars.push(val)
    } else if (t === '--name' || t.startsWith('--name=')) {
      result.name = t.includes('=') ? t.split('=')[1] : tokens[++i]
    } else if (t === '--restart' || t.startsWith('--restart=')) {
      result.restart = t.includes('=') ? t.split('=')[1] : tokens[++i]
    } else if (t === '--network' || t.startsWith('--network=')) {
      result.network = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (t === '-w' || t === '--workdir' || t.startsWith('--workdir=')) {
      result.workdir = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (t === '-u' || t === '--user' || t.startsWith('--user=')) {
      result.user = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (t === '-h' || t === '--hostname' || t.startsWith('--hostname=')) {
      result.hostname = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (t === '-d' || t === '--detach') {
      result.detach = true
    } else if (t === '--rm') {
      result.rm = true
    } else if (t === '--privileged') {
      result.privileged = true
    } else if (t === '--init') {
      result.init = true
    } else if (t === '--dns' || t.startsWith('--dns=')) {
      result.dns = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (t === '--cpus' || t.startsWith('--cpus=')) {
      result.cpus = t.includes('=') ? t.split('=')[1] : tokens[++i]
    } else if (t === '-m' || t === '--memory' || t.startsWith('--memory=')) {
      result.memory = t.includes('=') ? t.split('=').slice(1).join('=') : tokens[++i]
    } else if (!t.startsWith('-')) {
      if (!result.image) {
        result.image = t
      } else {
        result.command = tokens.slice(i).join(' ')
        break
      }
    } else {
      result.flags.push(t)
    }
    i++
  }

  return result.image ? result : null
}

function toCompose(parsed: ParsedField): string {
  const lines: string[] = ['services:']
  const serviceName = parsed.name || 'app'
  lines.push(`  ${serviceName}:`)
  lines.push(`    image: ${parsed.image}`)

  if (parsed.name) lines.push(`    container_name: ${parsed.name}`)
  if (parsed.restart) lines.push(`    restart: ${parsed.restart}`)
  if (parsed.workdir) lines.push(`    working_dir: ${parsed.workdir}`)
  if (parsed.user) lines.push(`    user: "${parsed.user}"`)
  if (parsed.hostname) lines.push(`    hostname: ${parsed.hostname}`)
  if (parsed.privileged) lines.push('    privileged: true')
  if (parsed.init) lines.push('    init: true')

  if (parsed.ports.length > 0) {
    lines.push('    ports:')
    parsed.ports.forEach(p => lines.push(`      - "${p}"`))
  }
  if (parsed.volumes.length > 0) {
    lines.push('    volumes:')
    parsed.volumes.forEach(v => lines.push(`      - ${v}`))
  }
  if (parsed.envVars.length > 0) {
    lines.push('    environment:')
    parsed.envVars.forEach(e => {
      if (e.includes('=')) {
        const [k, ...rest] = e.split('=')
        lines.push(`      ${k}: "${rest.join('=')}"`)
      } else {
        lines.push(`      - ${e}`)
      }
    })
  }
  if (parsed.network) lines.push(`    networks:\n      - ${parsed.network}`)
  if (parsed.cpus) lines.push(`    deploy:\n      resources:\n        limits:\n          cpus: "${parsed.cpus}"`)
  if (parsed.memory) lines.push(`    deploy:\n      resources:\n        limits:\n          memory: ${parsed.memory}`)
  if (parsed.dns) lines.push(`    dns:\n      - ${parsed.dns}`)

  if (parsed.network) {
    lines.push('')
    lines.push('networks:')
    lines.push(`  ${parsed.network}:`)
    lines.push('    external: true')
  }

  return lines.join('\n')
}

export default function DockerToCompose() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const convert = () => {
    if (!input.trim()) { setOutput(''); setError(''); return }
    const parsed = parseDockerRun(input)
    if (!parsed) { setError('Could not parse docker run command'); setOutput(''); return }
    setError('')
    setOutput(toCompose(parsed))
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Docker Run → Compose</h2>
        <p className="text-sm text-gray-400">Convert docker run commands to docker-compose.yml</p>
      </div>

      <InputPanel
        label="Docker Run Command"
        value={input}
        onChange={setInput}
        placeholder='docker run -d --name myapp -p 8080:80 -v /data:/app nginx:latest'
        rows={4}
      />

      <button
        onClick={convert}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Convert
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {output && (
        <div className="relative">
          <div className="absolute top-3 right-3">
            <CopyButton text={output} />
          </div>
          <OutputPanel label="docker-compose.yml" value={output} rows={15} />
        </div>
      )}
    </div>
  )
}
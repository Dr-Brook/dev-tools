export interface DiffLine {
  type: 'unchanged' | 'added' | 'removed'
  content: string
  lineNumberOld?: number
  lineNumberNew?: number
}

export function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n')
  const newLines = newText.split('\n')
  const result: DiffLine[] = []

  // Build LCS table
  const m = oldLines.length
  const n = newLines.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  // Backtrack
  let i = m
  let j = n
  const ops: { type: 'unchanged' | 'added' | 'removed'; content: string }[] = []

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      ops.push({ type: 'unchanged', content: oldLines[i - 1] })
      i--
      j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.push({ type: 'added', content: newLines[j - 1] })
      j--
    } else {
      ops.push({ type: 'removed', content: oldLines[i - 1] })
      i--
    }
  }

  ops.reverse()

  // Add line numbers
  let oldNum = 1
  let newNum = 1
  for (const op of ops) {
    if (op.type === 'unchanged') {
      result.push({ ...op, lineNumberOld: oldNum, lineNumberNew: newNum })
      oldNum++
      newNum++
    } else if (op.type === 'removed') {
      result.push({ ...op, lineNumberOld: oldNum })
      oldNum++
    } else {
      result.push({ ...op, lineNumberNew: newNum })
      newNum++
    }
  }

  return result
}

export function diffStats(lines: DiffLine[]) {
  const added = lines.filter((l) => l.type === 'added').length
  const removed = lines.filter((l) => l.type === 'removed').length
  const unchanged = lines.filter((l) => l.type === 'unchanged').length
  return { added, removed, unchanged }
}
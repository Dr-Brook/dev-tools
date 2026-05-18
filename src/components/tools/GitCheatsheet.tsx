import { useState, useMemo } from 'react'

interface GitCommand {
  command: string
  description: string
  category: string
}

const COMMANDS: GitCommand[] = [
  // Setup
  { command: 'git init', description: 'Initialize a new repository', category: 'Setup' },
  { command: 'git clone <url>', description: 'Clone a remote repository', category: 'Setup' },
  { command: 'git config --global user.name "<name>"', description: 'Set global username', category: 'Setup' },
  { command: 'git config --global user.email "<email>"', description: 'Set global email', category: 'Setup' },
  { command: 'git config --list', description: 'List all configuration', category: 'Setup' },
  // Basics
  { command: 'git status', description: 'Show working tree status', category: 'Basics' },
  { command: 'git add .', description: 'Stage all changes', category: 'Basics' },
  { command: 'git add <file>', description: 'Stage specific file', category: 'Basics' },
  { command: 'git commit -m "<msg>"', description: 'Commit staged changes', category: 'Basics' },
  { command: 'git commit --amend', description: 'Amend last commit', category: 'Basics' },
  // Branching
  { command: 'git branch', description: 'List branches', category: 'Branching' },
  { command: 'git branch <name>', description: 'Create new branch', category: 'Branching' },
  { command: 'git checkout <branch>', description: 'Switch to branch', category: 'Branching' },
  { command: 'git checkout -b <name>', description: 'Create and switch to branch', category: 'Branching' },
  { command: 'git switch <branch>', description: 'Switch to branch (newer)', category: 'Branching' },
  { command: 'git switch -c <name>', description: 'Create and switch (newer)', category: 'Branching' },
  { command: 'git branch -d <name>', description: 'Delete merged branch', category: 'Branching' },
  { command: 'git branch -D <name>', description: 'Force delete branch', category: 'Branching' },
  // Merging
  { command: 'git merge <branch>', description: 'Merge branch into current', category: 'Merging' },
  { command: 'git merge --no-ff <branch>', description: 'Merge without fast-forward', category: 'Merging' },
  { command: 'git merge --abort', description: 'Abort merge conflict', category: 'Merging' },
  { command: 'git rebase <branch>', description: 'Rebase onto branch', category: 'Merging' },
  { command: 'git rebase -i HEAD~<n>', description: 'Interactive rebase last n commits', category: 'Merging' },
  // Remote
  { command: 'git remote -v', description: 'List remotes', category: 'Remote' },
  { command: 'git remote add origin <url>', description: 'Add remote', category: 'Remote' },
  { command: 'git push origin <branch>', description: 'Push to remote', category: 'Remote' },
  { command: 'git push -u origin <branch>', description: 'Push and set upstream', category: 'Remote' },
  { command: 'git push --force', description: 'Force push (use with caution)', category: 'Remote' },
  { command: 'git pull', description: 'Fetch and merge', category: 'Remote' },
  { command: 'git fetch', description: 'Download remote changes', category: 'Remote' },
  // Stash
  { command: 'git stash', description: 'Stash current changes', category: 'Stash' },
  { command: 'git stash list', description: 'List stashes', category: 'Stash' },
  { command: 'git stash pop', description: 'Apply and remove last stash', category: 'Stash' },
  { command: 'git stash apply', description: 'Apply last stash without removing', category: 'Stash' },
  { command: 'git stash drop', description: 'Drop last stash', category: 'Stash' },
  { command: 'git stash clear', description: 'Remove all stashes', category: 'Stash' },
  // Log
  { command: 'git log', description: 'Show commit history', category: 'Log' },
  { command: 'git log --oneline', description: 'Compact log', category: 'Log' },
  { command: 'git log --graph --oneline', description: 'Graph log', category: 'Log' },
  { command: 'git log -<n>', description: 'Show last n commits', category: 'Log' },
  { command: 'git log --author="<name>"', description: 'Filter by author', category: 'Log' },
  { command: 'git diff', description: 'Show unstaged changes', category: 'Log' },
  { command: 'git diff --staged', description: 'Show staged changes', category: 'Log' },
  // Undo
  { command: 'git reset <file>', description: 'Unstage file', category: 'Undo' },
  { command: 'git reset --soft HEAD~1', description: 'Undo last commit, keep changes staged', category: 'Undo' },
  { command: 'git reset --mixed HEAD~1', description: 'Undo last commit, keep changes unstaged', category: 'Undo' },
  { command: 'git reset --hard HEAD~1', description: 'Undo last commit, discard changes', category: 'Undo' },
  { command: 'git checkout -- <file>', description: 'Discard changes in file', category: 'Undo' },
  { command: 'git clean -fd', description: 'Remove untracked files and dirs', category: 'Undo' },
  { command: 'git revert <commit>', description: 'Create undo commit', category: 'Undo' },
  // Tags
  { command: 'git tag', description: 'List tags', category: 'Tags' },
  { command: 'git tag <name>', description: 'Create lightweight tag', category: 'Tags' },
  { command: 'git tag -a <name> -m "<msg>"', description: 'Create annotated tag', category: 'Tags' },
  { command: 'git push origin --tags', description: 'Push all tags', category: 'Tags' },
]

const CATEGORIES = [...new Set(COMMANDS.map(c => c.category))]

export default function GitCheatsheet() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [copiedCmd, setCopiedCmd] = useState('')

  const filtered = useMemo(() => {
    return COMMANDS.filter(c => {
      const matchSearch = !search || c.command.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())
      const matchCategory = selectedCategory === 'All' || c.category === selectedCategory
      return matchSearch && matchCategory
    })
  }, [search, selectedCategory])

  const copyCmd = (cmd: string) => {
    navigator.clipboard.writeText(cmd)
    setCopiedCmd(cmd)
    setTimeout(() => setCopiedCmd(''), 1500)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Git Cheatsheet</h2>
        <p className="text-sm text-gray-400">Quick reference for common Git commands</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search commands..."
          className="flex-1 min-w-48 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['All', ...CATEGORIES].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-teal-400 text-gray-950'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {CATEGORIES.filter(cat => selectedCategory === 'All' || cat === selectedCategory).map(cat => {
          const cmds = filtered.filter(c => c.category === cat)
          if (cmds.length === 0) return null
          return (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-teal-400 mb-2">{cat}</h3>
              <div className="space-y-1">
                {cmds.map((c, i) => (
                  <div
                    key={`${cat}-${i}`}
                    className="flex items-center justify-between gap-3 rounded-lg bg-gray-900 border border-gray-800 px-3 py-2 hover:border-gray-700 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <code className="text-sm text-teal-300 break-all">{c.command}</code>
                      <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>
                    </div>
                    <button
                      onClick={() => copyCmd(c.command)}
                      className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        copiedCmd === c.command
                          ? 'bg-teal-400/20 text-teal-400'
                          : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      {copiedCmd === c.command ? '✓' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
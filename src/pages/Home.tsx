import { Link } from 'react-router'
import { tools } from '../tools'

export default function Home() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-100">Developer Tools</h1>
        <p className="mt-1 text-gray-400">
          Fast, private, client-side utilities. No data leaves your browser.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.path}
            to={tool.path}
            className="group rounded-xl border border-gray-800 bg-gray-900 p-5 transition-colors hover:border-teal-400/30 hover:bg-gray-800"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{tool.icon}</span>
              <div>
                <h3 className="font-semibold text-gray-100 group-hover:text-teal-400">
                  {tool.name}
                </h3>
                <p className="text-sm text-gray-500">{tool.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
import { useState } from 'react'
import { useStore } from '../hooks/useSessionStore'

export default function BrandSetupPanel() {
  const { state, addKeyword, removeKeyword } = useStore()
  const [input, setInput] = useState('')

  const handleAdd = () => {
    const trimmed = input.trim()
    if (trimmed && !state.brandKeywords.includes(trimmed)) {
      addKeyword(trimmed)
      setInput('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAdd()
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Brand Setup</h2>
      </div>
      <div className="card-body space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add brand keyword..."
            className="flex-1 text-sm bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
          <button
            onClick={handleAdd}
            disabled={!input.trim()}
            className="px-3 py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors"
          >
            Add
          </button>
        </div>
        {state.brandKeywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {state.brandKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-600/20 text-brand-300 text-xs rounded-full border border-brand-600/30"
              >
                {kw}
                <button onClick={() => removeKeyword(kw)} className="hover:text-brand-200 ml-0.5" aria-label={`Remove ${kw}`}>
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}
        {state.brandKeywords.length === 0 && (
          <p className="text-xs text-gray-500 italic">Add brand names, products, or competitors to focus analysis</p>
        )}
      </div>
    </div>
  )
}

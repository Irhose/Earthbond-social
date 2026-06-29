import { useState } from 'react'
import { useStore } from '../hooks/useSessionStore'
import { analyzeWithClaude, PLATFORMS } from '../services/claudeService'

export default function ContentIngestionPanel() {
  const { state, addMentions } = useStore()
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState('twitter')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    const trimmed = text.trim()
    if (!trimmed) return
    if (state.brandKeywords.length === 0) {
      setError('Add at least one brand keyword first')
      return
    }

    setLoading(true)
    setError('')

    try {
      const rawMentions = trimmed
        .split('\n')
        .filter((l) => l.trim())
        .map((t) => ({ text: t.trim(), platform }))

      const results = await analyzeWithClaude(rawMentions, state.brandKeywords, state.apiKey)
      const analyzed = results.map((r) => ({ ...r, platform }))
      addMentions(analyzed)
      setText('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const isDisabled = loading || !text.trim() || state.brandKeywords.length === 0

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Content Ingestion</h2>
      </div>
      <div className="card-body space-y-3">
        <div className="flex gap-2">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="text-sm bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 w-36"
          >
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste posts, comments, or threads (one per line)..."
          rows={6}
          className="w-full text-sm bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        <button
          onClick={handleSubmit}
          disabled={isDisabled}
          className="w-full py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            'Analyze with Groq (Llama 3)'
          )}
        </button>
      </div>
    </div>
  )
}

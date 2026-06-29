import { useState } from 'react'
import { useStore } from '../hooks/useSessionStore'
import { analyzeWithClaude, PLATFORMS, CRAWL_PLATFORMS } from '../services/claudeService'
import { crawlPlatforms } from '../services/crawlService'

const TABS = [
  { id: 'paste', label: 'Paste' },
  { id: 'crawl', label: 'Crawl' },
]

export default function ContentIngestionPanel() {
  const { state, addMentions } = useStore()
  const [tab, setTab] = useState('paste')
  const [text, setText] = useState('')
  const [platform, setPlatform] = useState('twitter')
  const [selectedPlatforms, setSelectedPlatforms] = useState(['reddit', 'nairaland'])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [crawlProgress, setCrawlProgress] = useState('')

  const togglePlatform = (id) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handlePasteSubmit = async () => {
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

  const handleCrawlSubmit = async () => {
    if (state.brandKeywords.length === 0) {
      setError('Add at least one brand keyword first')
      return
    }
    if (selectedPlatforms.length === 0) {
      setError('Select at least one platform')
      return
    }

    setLoading(true)
    setError('')
    setCrawlProgress('Searching platforms...')

    try {
      const rawMentions = await crawlPlatforms(selectedPlatforms, state.brandKeywords, state.apiKey)
      if (rawMentions.length === 0) {
        setError('No mentions found. Try different keywords or platforms.')
        setLoading(false)
        setCrawlProgress('')
        return
      }

      setCrawlProgress(`Found ${rawMentions.length} mentions. Analyzing with AI...`)
      const results = await analyzeWithClaude(rawMentions, state.brandKeywords, state.apiKey)
      const analyzed = results.map((r) => {
        const original = rawMentions.find((m) => m.text === r.text)
        return { ...r, platform: original?.platform || 'reddit' }
      })
      addMentions(analyzed)
      setCrawlProgress(`Added ${analyzed.length} analyzed mentions.`)
      setTimeout(() => setCrawlProgress(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const pasteDisabled = loading || !text.trim() || state.brandKeywords.length === 0
  const crawlDisabled = loading || selectedPlatforms.length === 0 || state.brandKeywords.length === 0

  return (
    <div className="card">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Content Ingestion</h2>
        <div className="flex bg-gray-800 rounded-lg p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                tab === t.id ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="card-body space-y-3">
        {tab === 'paste' && (
          <>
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
          </>
        )}

        {tab === 'crawl' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-400">
              Search platforms for conversations matching your brand keywords.
              <br />
              <span className="text-gray-500">Reddit uses the live API. Others generate realistic simulated results.</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {CRAWL_PLATFORMS.map((p) => {
                const selected = selectedPlatforms.includes(p.id)
                return (
                  <button
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-gray-700 border-brand-500/50 text-gray-100'
                        : 'bg-gray-800/50 border-gray-700 text-gray-500 hover:text-gray-300'
                    }`}
                    style={selected ? { borderColor: p.color + '80' } : {}}
                  >
                    {selected && '\u2713 '}{p.label}
                  </button>
                )
              })}
            </div>
            {state.apiKey && (
              <p className="text-xs text-gray-500">
                X/Twitter will use real API if Bearer token is provided in header.
              </p>
            )}
          </div>
        )}

        {error && <p className="text-xs text-red-400">{error}</p>}
        {crawlProgress && !loading && (
          <p className="text-xs text-green-400">{crawlProgress}</p>
        )}

        <button
          onClick={tab === 'paste' ? handlePasteSubmit : handleCrawlSubmit}
          disabled={tab === 'paste' ? pasteDisabled : crawlDisabled}
          className="w-full py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {tab === 'crawl' ? 'Searching & Analyzing...' : 'Analyzing...'}
            </>
          ) : tab === 'crawl' ? (
            'Crawl & Analyze'
          ) : (
            'Analyze with Groq'
          )}
        </button>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useStore } from '../hooks/useSessionStore'
import { analyzeWithClaude, PLATFORMS, CRAWL_PLATFORMS } from '../services/claudeService'
import { crawlPlatforms } from '../services/crawlService'

const ACCESSIBLE = ['reddit', 'nairaland']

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
  const [crawlLog, setCrawlLog] = useState([])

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
    setCrawlLog([])
    const log = []

    for (const pid of selectedPlatforms) {
      const pf = CRAWL_PLATFORMS.find((p) => p.id === pid)
      log.push({ platform: pid, label: pf?.label || pid, status: 'searching', message: '' })
      setCrawlLog([...log])
    }

    const allRawMentions = []

    for (const [idx, pid] of selectedPlatforms.entries()) {
      try {
        const posts = await crawlPlatforms([pid], state.brandKeywords, state.apiKey)
        allRawMentions.push(...posts)
        log[idx] = { ...log[idx], status: 'success', message: `${posts.length} mentions found` }
      } catch (err) {
        log[idx] = { ...log[idx], status: 'fail', message: err.message }
      }
      setCrawlLog([...log])
    }

    if (allRawMentions.length === 0) {
      setError('No results from any selected platform. See per-platform errors above.')
      setLoading(false)
      return
    }

    try {
      log.push({ platform: null, label: 'AI Analysis', status: 'searching', message: '' })
      setCrawlLog([...log])
      setError('')

      const results = await analyzeWithClaude(allRawMentions, state.brandKeywords, state.apiKey)
      const analyzed = results.map((r) => {
        const original = allRawMentions.find((m) => m.text === r.text)
        return { ...r, platform: original?.platform || 'reddit' }
      })
      addMentions(analyzed)
      log[log.length - 1] = { platform: null, label: 'AI Analysis', status: 'success', message: `${analyzed.length} mentions analyzed` }
      setCrawlLog([...log])
    } catch (err) {
      const lastIdx = log.length - 1
      log[lastIdx] = { ...log[lastIdx], status: 'fail', message: err.message }
      setCrawlLog([...log])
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
              Search real platforms for conversations about your brand keywords.
            </p>
            <div className="flex flex-wrap gap-2">
              {CRAWL_PLATFORMS.map((p) => {
                const selected = selectedPlatforms.includes(p.id)
                const accessible = ACCESSIBLE.includes(p.id)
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

            {crawlLog.length > 0 && (
              <div className="space-y-1.5 bg-gray-900 rounded-lg p-3 max-h-48 overflow-y-auto">
                {crawlLog.map((entry, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    {entry.status === 'searching' && <span className="w-3 h-3 mt-0.5 border-2 border-gray-500 border-t-brand-400 rounded-full animate-spin shrink-0" />}
                    {entry.status === 'success' && <span className="text-green-400 mt-0.5 shrink-0">&#x2713;</span>}
                    {entry.status === 'fail' && <span className="text-red-400 mt-0.5 shrink-0">&#x2717;</span>}
                    <div className="flex-1 min-w-0">
                      <span className="text-gray-300 font-medium">{entry.label}</span>
                      {entry.message && (
                        <p className={`text-xs mt-0.5 ${entry.status === 'fail' ? 'text-red-400' : 'text-gray-500'} break-words`}>
                          {entry.message}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedPlatforms.some((p) => !ACCESSIBLE.includes(p)) && (
              <p className="text-xs text-yellow-500">
                Instagram, Facebook, and TikTok require server-side API access and will fail.
                Use the Paste tab to manually submit posts from these platforms.
              </p>
            )}
          </div>
        )}

        {error && !crawlLog.some((e) => e.status === 'fail') && (
          <p className="text-xs text-red-400">{error}</p>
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

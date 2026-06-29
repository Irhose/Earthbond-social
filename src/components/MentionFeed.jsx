import { useMemo, useState } from 'react'
import { useDerivedData, useStore } from '../hooks/useSessionStore'
import { PLATFORMS } from '../services/claudeService'

const TAG_STYLES = {
  pain_point: { bg: 'bg-red-500/10', text: 'text-red-400', dot: '🔴', label: 'Pain Point' },
  positive_signal: { bg: 'bg-green-500/10', text: 'text-green-400', dot: '🟢', label: 'Positive Signal' },
  neutral_observation: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', dot: '🟡', label: 'Observation' },
}

const SENTIMENT_STYLES = {
  positive: 'text-green-400',
  negative: 'text-red-400',
  neutral: 'text-gray-400',
}

const RISK_STYLES = {
  reputational: { label: 'Reputational', class: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  crisis: { label: 'Crisis', class: 'bg-red-500/10 text-red-400 border-red-500/30' },
  churn_signal: { label: 'Churn Risk', class: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
}

export default function MentionFeed() {
  const { mentions, platformColors } = useDerivedData()
  const { clearMentions } = useStore()
  const [filterTag, setFilterTag] = useState('all')

  const filtered = useMemo(() => {
    if (filterTag === 'all') return mentions
    return mentions.filter((m) => m.tag === filterTag)
  }, [mentions, filterTag])

  const getPlatform = (id) => PLATFORMS.find((p) => p.id === id)

  return (
    <div className="card flex flex-col h-full">
      <div className="card-header flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Mention Feed</h2>
        <div className="flex items-center gap-2">
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="text-xs bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-gray-300 focus:border-brand-500"
          >
            <option value="all">All ({mentions.length})</option>
            <option value="pain_point">Pain Points</option>
            <option value="positive_signal">Positive Signals</option>
            <option value="neutral_observation">Observations</option>
          </select>
          {mentions.length > 0 && (
            <button onClick={clearMentions} className="text-xs text-gray-500 hover:text-red-400 transition-colors">
              Clear
            </button>
          )}
        </div>
      </div>
      <div className="card-body flex-1 overflow-y-auto scrollbar-thin space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-sm">No mentions yet</p>
            <p className="text-gray-600 text-xs mt-1">Add keywords and submit content to get started</p>
          </div>
        )}
        {filtered.map((m, i) => {
          const tagStyle = TAG_STYLES[m.tag]
          const platform = getPlatform(m.platform)
          return (
            <div key={i} className="p-3 rounded-lg bg-gray-800/50 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  {platform && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full border" style={{ borderColor: platform.color + '40', color: platform.color, backgroundColor: platform.color + '15' }}>
                      {platform.label}
                    </span>
                  )}
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${tagStyle.bg} ${tagStyle.text}`}>
                    {tagStyle.dot} {tagStyle.label}
                  </span>
                </div>
                <span className={`text-xs font-medium capitalize ${SENTIMENT_STYLES[m.sentiment]}`}>{m.sentiment}</span>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{m.summary}</p>
              {m.riskFlags && m.riskFlags.length > 0 && (
                <div className="flex gap-1.5 mt-1.5">
                  {m.riskFlags.map((rf) => {
                    const s = RISK_STYLES[rf]
                    return s ? (
                      <span key={rf} className={`text-xs px-2 py-0.5 rounded-full border ${s.class}`}>
                        {s.label}
                      </span>
                    ) : null
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

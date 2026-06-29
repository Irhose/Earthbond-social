import { useDerivedData } from '../hooks/useSessionStore'

const SENTIMENT_ICONS = {
  positive: '🟢',
  negative: '🔴',
  neutral: '🟡',
}

export default function ThemesTracker() {
  const { themes } = useDerivedData()

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Emerging Themes</h2>
      </div>
      <div className="card-body space-y-3">
        {themes.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">No themes identified</p>
            <p className="text-gray-600 text-xs mt-1">Submit content to surface emerging trends</p>
          </div>
        )}
        {themes.map((theme) => (
          <div key={theme.label} className="p-3 rounded-lg bg-gray-800/40 border border-gray-800">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium text-gray-200">{theme.label}</h3>
                <span className="text-xs text-gray-500">({theme.count})</span>
              </div>
              <span className="text-xs">{SENTIMENT_ICONS[theme.sentiment]}</span>
            </div>
            <div className="space-y-1">
              {theme.examples.map((ex, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs">
                  <span className="text-gray-600 mt-0.5">&bull;</span>
                  <span className="text-gray-400 flex-1">{ex.text}</span>
                  <span className="text-gray-500 shrink-0">{SENTIMENT_ICONS[ex.sentiment]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

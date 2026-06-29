import { useStore, useDerivedData } from '../hooks/useSessionStore'

export default function Header() {
  const { state, setApiKey } = useStore()
  const { totalMentions, painPoints, riskMentions, positiveSignals } = useDerivedData()

  return (
    <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-sm font-bold">SL</div>
            <h1 className="text-xl font-bold text-white">Social Listening Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="password"
                placeholder="Your Groq API Key"
                value={state.apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="text-sm bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 w-48 text-gray-300 placeholder-gray-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-brand-400 hover:text-brand-300 shrink-0"
              >
                Get free key
              </a>
            </div>
          </div>
        </div>
        <div className="flex gap-4 text-sm">
          <Stat label="Total Mentions" value={totalMentions} />
          <Stat label="Pain Points" value={painPoints.length} color="text-red-400" />
          <Stat label="Positive Signals" value={positiveSignals.length} color="text-green-400" />
          <Stat label="Risk Flags" value={riskMentions.length} color="text-yellow-400" />
        </div>
      </div>
    </header>
  )
}

function Stat({ label, value, color = 'text-gray-300' }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-gray-500">{label}:</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  )
}

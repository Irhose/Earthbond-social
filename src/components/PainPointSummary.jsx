import { useDerivedData } from '../hooks/useSessionStore'

export default function PainPointSummary() {
  const { painPointSummary } = useDerivedData()

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Pain Point Summary</h2>
      </div>
      <div className="card-body space-y-3">
        {painPointSummary.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">No pain points detected</p>
            <p className="text-gray-600 text-xs mt-1">Issues will appear here as mentions are analyzed</p>
          </div>
        )}
        {painPointSummary.map((pp) => (
          <div key={pp.label} className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="text-sm font-medium text-gray-200">{pp.label}</h3>
              <span className="text-xs font-semibold text-red-400">x{pp.count}</span>
            </div>
            <ul className="space-y-1">
              {pp.examples.map((ex, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-gray-400">
                  <span className="text-red-400/60 mt-0.5 shrink-0">&#x2022;</span>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

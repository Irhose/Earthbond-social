import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useDerivedData } from '../hooks/useSessionStore'
import { PLATFORMS } from '../services/claudeService'

export default function VolumeChart() {
  const { volumeByPlatform } = useDerivedData()

  const data = PLATFORMS.map((p) => ({
    name: p.label,
    value: volumeByPlatform[p.id] || 0,
    color: p.color,
  }))

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">Volume by Platform</h2>
      </div>
      <div className="card-body">
        {data.every((d) => d.value === 0) ? (
          <div className="h-48 flex items-center justify-center">
            <p className="text-gray-500 text-sm">No data yet</p>
          </div>
        ) : (
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={{ stroke: '#374151' }} tickLine={false} />
                <YAxis tick={{ fill: '#9CA3AF', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: 8, fontSize: 12, color: '#E5E7EB' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

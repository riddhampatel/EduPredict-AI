import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type Props = {
  distribution: Record<string, number>
}

const COLORS: Record<string, string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
}

export const RiskCharts = ({ distribution }: Props) => {
  const data = Object.entries(distribution).map(([level, count]) => ({ level, count }))

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <article aria-label="Risk distribution pie chart" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Risk Distribution (Pie)</h3>
        <div className="h-64" role="img" aria-label="Pie chart showing risk distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="count" nameKey="level" outerRadius={90} label>
                {data.map((entry) => (
                  <Cell key={entry.level} fill={COLORS[entry.level] ?? '#6366f1'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <ul className="mt-3 text-sm" aria-label="Risk legend">
          {data.map((d) => (
            <li key={d.level} className="flex items-center gap-2">
              <span className="inline-block h-3 w-3" style={{ backgroundColor: COLORS[d.level] }} aria-hidden="true" />
              <span className="font-medium capitalize">{d.level}</span>
              <span className="ml-2 text-slate-500">{d.count}</span>
            </li>
          ))}
        </ul>
      </article>

      <article aria-label="Risk distribution bar chart" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">Risk Distribution (Bar)</h3>
        <div className="h-64" role="img" aria-label="Bar chart showing risk distribution">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="level" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {data.map((entry) => (
                  <Cell key={entry.level} fill={COLORS[entry.level] ?? '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  )
}

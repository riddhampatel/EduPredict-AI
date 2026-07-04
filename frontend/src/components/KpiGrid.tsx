import { KpiCard } from './KpiCard'
import type { Kpis } from '../types'

type Props = {
  data: Kpis | null
}

export const KpiGrid = ({ data }: Props) => {
  if (!data) {
    return <p className="text-sm text-slate-500">Loading KPIs...</p>
  }

  return (
    <section role="list" aria-label="Key performance indicators" className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-6">
      <h2 className="sr-only">Key performance indicators</h2>
      <KpiCard label="Total Students" value={data.total_students} />
      <KpiCard label="Avg Attendance" value={`${data.average_attendance}%`} />
      <KpiCard label="Avg Marks" value={`${data.average_marks}%`} />
      <KpiCard label="High Risk" value={data.high_risk_students} tone="danger" />
      <KpiCard label="Medium Risk" value={data.medium_risk_students} />
      <KpiCard label="Low Risk" value={data.low_risk_students} tone="success" />
    </section>
  )
}

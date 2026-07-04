import { KpiGrid } from '../components/KpiGrid'
import { RiskCharts } from '../components/RiskCharts'
import type { Kpis } from '../types'

type Props = {
  kpis: Kpis | null
  distribution: Record<string, number>
}

export default function Analytics({ kpis, distribution }: Props) {
  return (
    <section aria-label="Analytics dashboard" className="space-y-6">
      <KpiGrid data={kpis} />
      {Object.keys(distribution).length > 0 ? (
        <RiskCharts distribution={distribution} />
      ) : null}
    </section>
  )
}
